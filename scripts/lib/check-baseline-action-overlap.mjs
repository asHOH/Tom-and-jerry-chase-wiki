import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createJiti } from 'jiti';

const serverOnlyStub = fileURLToPath(new URL('./server-only-stub.mjs', import.meta.url));

export function loadCanonicalSource(root) {
  const directory = path.resolve(root);
  const loader = createJiti(path.join(directory, 'package.json'), {
    alias: { '@': path.join(directory, 'src'), 'server-only': serverOnlyStub },
    moduleCache: false,
  });
  return loader(path.join(directory, 'src/lib/gameData/published/canonicalSources.ts'))
    .getCanonicalGameData;
}

export function checkBaselineActionOverlap({
  baselineDirectory,
  candidateDirectory,
  snapshot,
  findOverlaps,
  warn = console.warn,
}) {
  if (!baselineDirectory) {
    if (snapshot.rows.length > 0) {
      warn(
        'game_data_baseline_guard_unavailable: Set GAME_DATA_BASELINE_DIR to the active release directory to check source changes against approved edits.'
      );
    }
    return;
  }
  // An explicitly supplied but unreadable baseline fails the build; never silently skip it.
  const overlaps = findOverlaps(
    loadCanonicalSource(baselineDirectory),
    loadCanonicalSource(candidateDirectory),
    snapshot
  );
  if (overlaps.length > 0) {
    throw new Error(
      `game_data_baseline_action_overlap: Reconcile approved edits before deploying changed canonical data. ${JSON.stringify(overlaps)}`
    );
  }
}
