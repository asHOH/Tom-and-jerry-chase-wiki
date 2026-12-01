import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createJiti } from 'jiti';

import {
  checkBaselineActionOverlap,
  loadCanonicalSource,
} from './check-baseline-action-overlap.mjs';

const projectRoot = fileURLToPath(new URL('../..', import.meta.url));
const jiti = createJiti(import.meta.url);
const { findBaselineActionOverlaps } = jiti('../../src/lib/gameData/baselineActionOverlap.ts');

async function fixture(t) {
  const temporaryRoot = path.join(projectRoot, 'tmp');
  await mkdir(temporaryRoot, { recursive: true });
  const directory = await mkdtemp(path.join(temporaryRoot, 'baseline-guard-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const [name, skills] of [
    ['active', ['a', 'b', 'c']],
    ['candidate', ['a', 'b', 'c', 'd']],
  ]) {
    const root = path.join(directory, name);
    await mkdir(path.join(root, 'src/lib/gameData/published'), { recursive: true });
    await writeFile(path.join(root, 'package.json'), '{}');
    await writeFile(
      path.join(root, 'src/value.ts'),
      `export const value = ${JSON.stringify({ Tom: { skills } })};`
    );
    await writeFile(
      path.join(root, 'src/lib/gameData/published/canonicalSources.ts'),
      "import 'server-only'; import { value } from '@/value'; export function getCanonicalGameData() { return value; }"
    );
  }
  return {
    baselineDirectory: path.join(directory, 'active'),
    candidateDirectory: path.join(directory, 'candidate'),
  };
}

test('baseline and candidate canonical imports keep their aliases isolated', async (t) => {
  const directories = await fixture(t);
  assert.equal(
    loadCanonicalSource(directories.baselineDirectory)('characters').Tom.skills.length,
    3
  );
  assert.equal(
    loadCanonicalSource(directories.candidateDirectory)('characters').Tom.skills.length,
    4
  );
  assert.equal(
    loadCanonicalSource(directories.baselineDirectory)('characters').Tom.skills.length,
    3
  );
  assert.throws(
    () =>
      checkBaselineActionOverlap({
        ...directories,
        findOverlaps: findBaselineActionOverlaps,
        snapshot: {
          rows: [
            {
              rowId: 'approved-1',
              entityType: 'characters',
              actions: [
                {
                  op: 'set',
                  path: 'Tom.skills',
                  oldValue: ['a', 'b', 'c'],
                  newValue: ['edited', 'b', 'c'],
                },
              ],
            },
          ],
        },
      }),
    /game_data_baseline_action_overlap.*approved-1.*Tom.skills/
  );
  checkBaselineActionOverlap({
    ...directories,
    findOverlaps: findBaselineActionOverlaps,
    snapshot: { rows: [] },
  });
});

test('missing baseline warns for approved rows; an explicitly invalid baseline fails', async (t) => {
  const warnings = [];
  checkBaselineActionOverlap({
    snapshot: { rows: [{}] },
    warn: (message) => warnings.push(message),
  });
  assert.match(warnings[0], /game_data_baseline_guard_unavailable/);
  checkBaselineActionOverlap({
    snapshot: { rows: [] },
    warn: () => assert.fail('no active edits'),
  });
  const directories = await fixture(t);
  assert.throws(
    () =>
      checkBaselineActionOverlap({
        ...directories,
        baselineDirectory: path.join(directories.baselineDirectory, 'missing'),
        findOverlaps: findBaselineActionOverlaps,
        snapshot: { rows: [] },
      }),
    /Cannot find module/
  );
});
