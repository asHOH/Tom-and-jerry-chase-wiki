import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('CI supersedes only earlier runs for the same PR and isolates each branch push', () => {
  const source = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  const concurrency = source.match(/^concurrency:\s*\n((?:[ \t]+[^\n]+\n)+)/m)?.[1];
  assert.ok(concurrency);
  assert.match(
    concurrency,
    /^  group: \$\{\{ github\.workflow \}\}-\$\{\{ github\.event_name \}\}-\$\{\{ github\.run_attempt == 1 && github\.event\.pull_request\.number \|\| github\.run_id \}\}\s*$/m
  );
  assert.match(
    concurrency,
    /^  cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}\s*$/m
  );
});
