import { randomUUID } from 'node:crypto';
import { readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { createJiti } from 'jiti';

import { checkBaselineActionOverlap } from './lib/check-baseline-action-overlap.mjs';
import { BuildOutputError, runBuildOutput } from './lib/run-build-output.mjs';

const { loadEnvConfig } = nextEnv;
const projectRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const serverOnlyStub = fileURLToPath(new URL('./lib/server-only-stub.mjs', import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: {
    '@': path.join(projectRoot, 'src'),
    'server-only': serverOnlyStub,
  },
});

loadEnvConfig(projectRoot);

const {
  addFinalEpochMeasurement,
  createDisabledBuildGameDataPrepass,
  createEnabledBuildGameDataPrepass,
} = jiti('../src/lib/gameData/buildGameDataPrepass.ts');
const { runBuildAttemptCoordinator } = jiti('../src/lib/gameData/buildAttemptCoordinator.ts');
const {
  readBuildGameDataArtifactFile,
  removeBuildGameDataArtifactFile,
  writeBuildGameDataArtifactFile,
} = jiti('../src/lib/gameData/buildArtifactFile.ts');
const { parseApprovedActionArtifactPayload } = jiti(
  '../src/lib/gameData/approvedActionArtifact.ts'
);
const { createPublishedDomainRevision } = jiti('../src/lib/gameData/published/revision.ts');
const { referenceDomains } = jiti('../src/lib/referenceSources.ts');
const { queryCharacterContributorSource } = jiti(
  '../src/lib/gameData/characterContributorSourceQuery.ts'
);
const { queryApprovedPublicActionSource } = jiti('../src/lib/gameData/publicActionQueries.ts');
const { readApprovedReplayEpoch } = jiti('../src/lib/gameData/approvedReplayEpoch.ts');
const { querySyncedHistorySource } = jiti('../src/lib/gameData/syncedHistorySourceQuery.ts');
const { fetchWithRetry } = jiti('../src/lib/supabase/fetch-retry.ts');
const { findBaselineActionOverlaps } = jiti('../src/lib/gameData/baselineActionOverlap.ts');

const outputScript = process.argv[2];
if (!['build:output', 'build:output:debug', 'build:output:skip-images'].includes(outputScript)) {
  throw new Error('usage: run-build-with-game-data.mjs <internal-output-script>');
}

const deploymentIdentity = process.env.DEPLOY_BUILD_ID?.trim() || randomUUID();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const publishableKey = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)?.trim();
const deliberatelyDisabled =
  process.env.NEXT_PUBLIC_DISABLE_ARTICLES === '1' || (!supabaseUrl && !publishableKey);

if (!deliberatelyDisabled && (!supabaseUrl || !publishableKey)) {
  throw new Error('Supabase build acquisition requires both URL and publishable key');
}

// This acquisition client is deliberately constructed here from only the public
// configuration. It never consults or selects an admin/secret client.
const acquisitionClient = deliberatelyDisabled
  ? undefined
  : createClient(supabaseUrl, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: { fetch: fetchWithRetry },
    });

function artifactPathForAttempt(attempt) {
  return path.join(
    projectRoot,
    '.tmp',
    'build-game-data',
    `${deploymentIdentity}-${attempt}-${randomUUID()}.json`
  );
}

async function removeGeneratedOutput() {
  await rm(path.join(projectRoot, '.next'), { recursive: true, force: true });
  const publicDirectory = path.join(projectRoot, 'public');
  let entries = [];
  try {
    entries = await readdir(publicDirectory);
  } catch {
    return;
  }
  await Promise.all(
    entries
      .filter((name) =>
        /^(sw(?:\.js(?:\.map)?)?|swe-worker-.*|workbox-.*|fallback-.*|version\.json)$/.test(name)
      )
      .map((name) => rm(path.join(publicDirectory, name), { force: true }))
  );
}

await runBuildAttemptCoordinator({
  maxAttempts: 3,
  async prepareAttempt(attempt) {
    const artifactPath = artifactPathForAttempt(attempt);
    const result = deliberatelyDisabled
      ? createDisabledBuildGameDataPrepass(attempt, deploymentIdentity)
      : await createEnabledBuildGameDataPrepass(attempt, deploymentIdentity, {
          queryContributors: () => queryCharacterContributorSource(acquisitionClient),
          querySyncedHistory: () => querySyncedHistorySource(acquisitionClient),
          readReplayEpoch: () => readApprovedReplayEpoch(acquisitionClient),
          queryApprovedActions: () => queryApprovedPublicActionSource(acquisitionClient),
        });
    await writeBuildGameDataArtifactFile(artifactPath, result.artifact);
    return { artifactPath, replayEpoch: result.replayEpoch, summary: result.summary };
  },
  runOutputPipeline: async (_attempt, artifactPath) => {
    const artifact = await readBuildGameDataArtifactFile(artifactPath, deploymentIdentity);
    const approvedActions = parseApprovedActionArtifactPayload(artifact.approvedActions);
    if (!deliberatelyDisabled) {
      checkBaselineActionOverlap({
        baselineDirectory: process.env.GAME_DATA_BASELINE_DIR?.trim(),
        candidateDirectory: projectRoot,
        snapshot: approvedActions.snapshot,
        findOverlaps: findBaselineActionOverlaps,
      });
    }
    await runBuildOutput(outputScript, {
      cwd: projectRoot,
      env: {
        ...process.env,
        TJWIKI_REFERENCE_BUILD_REVISIONS: JSON.stringify(
          Object.fromEntries(
            referenceDomains.map((domain) => [
              domain,
              createPublishedDomainRevision(deploymentIdentity, domain, approvedActions.snapshot),
            ])
          )
        ),
        DEPLOY_BUILD_ID: deploymentIdentity,
        GAME_DATA_BUILD_ARTIFACT_PATH: artifactPath,
        TJWIKI_GAME_DATA_ARTIFACT_METADATA: JSON.stringify({
          deploymentIdentity: artifact.deploymentIdentity,
          replayEpoch: approvedActions.payload.replayEpoch,
          actionRevision: approvedActions.snapshot.actionRevision,
          rowCount: approvedActions.payload.rowCount,
        }),
      },
    });
  },
  async readFinalEpoch() {
    if (!acquisitionClient) throw new Error('unexpected_disabled_epoch_read');
    const startedAt = performance.now();
    const epoch = await readApprovedReplayEpoch(acquisitionClient);
    return { epoch, durationMs: performance.now() - startedAt };
  },
  addFinalEpochMeasurement,
  async cleanFailedAttempt(artifactPath) {
    await removeGeneratedOutput();
    if (artifactPath) await removeBuildGameDataArtifactFile(artifactPath);
  },
  removeAcceptedArtifact: removeBuildGameDataArtifactFile,
  emitSummary(summary) {
    console.log(JSON.stringify(summary));
  },
}).catch((error) => {
  // The coordinator has finished cleanup; preserve the child's status for deploy diagnostics.
  console.error(error);
  process.exitCode = error instanceof BuildOutputError ? error.exitCode : 1;
});
