import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { EXCLUDED_ACTOR_PROFILE_NAMES } from '../src/features/actor-profiles/normalization';
import { assertValidActorProfiles } from '../src/features/actor-profiles/schema';
import {
  getActorProfileReferences,
  getPlayableCharacterRefs,
} from './actor-profile-validation-context';

const CANONICAL_PATH = resolve(
  process.cwd(),
  'src/features/actor-profiles/data/actorProfiles.json'
);
const RAW_PATH = 'src/data/roles.json';

const main = async () => {
  const canonicalInput = JSON.parse(await readFile(CANONICAL_PATH, 'utf8')) as unknown;
  const profiles = assertValidActorProfiles(canonicalInput, {
    playableCharacters: getPlayableCharacterRefs(),
    references: await getActorProfileReferences(),
    excludedNames: EXCLUDED_ACTOR_PROFILE_NAMES,
  });

  if (existsSync('.git')) {
    const trackedRawPath = execFileSync('git', ['ls-files', '--', RAW_PATH], {
      encoding: 'utf8',
    }).trim();
    if (trackedRawPath.length > 0) throw new Error(`${RAW_PATH} must not be tracked`);
    execFileSync('git', ['check-ignore', '--quiet', '--', RAW_PATH]);
  } else if (existsSync(RAW_PATH)) {
    // Docker and source archives have no Git index to check.
    throw new Error(`${RAW_PATH} must not be included in a source archive`);
  }
  console.log(`Validated ${profiles.length} canonical actor profiles`);
};

await main();
