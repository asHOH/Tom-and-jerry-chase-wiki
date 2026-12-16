// Run from the repository root. Default is a local dry run. --write additionally
// checks the public replay source, and never writes to the database.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import nextEnv from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { createJiti } from 'jiti';

import {
  descriptionSources,
  planDescriptionMigration,
} from './lib/description-format-migration.mjs';

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || !['--write', '--public'].includes(args[0]))) {
  throw new Error('Usage: node scripts/migrate-description-format.mjs [--public | --write]');
}

const sources = descriptionSources.map((file) => [file, readFileSync(file, 'utf8')]);
const { changes, counts } = planDescriptionMigration(sources);
console.log('Planned conversion', counts);
for (const { file } of changes) console.log(file);

if (args.length) {
  nextEnv.loadEnvConfig(process.cwd());
  const env = process.env;
  const client = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  );
  const jiti = createJiti(import.meta.url, {
    alias: {
      '@': path.resolve('src'),
      'server-only': path.resolve('scripts/lib/server-only-stub.mjs'),
    },
  });
  const { queryApprovedPublicActionSource } = jiti('../src/lib/gameData/publicActionQueries.ts');
  const { rows, exactCount } = await queryApprovedPublicActionSource(client);
  console.log('Public action count', exactCount);
  if (rows.length !== exactCount || exactCount !== 0) {
    throw new Error('Public snapshot changed. Review overlapping edits before converting.');
  }
}

if (args[0] === '--write') {
  for (const { file, source } of changes) {
    if (readFileSync(file, 'utf8') !== source)
      throw new Error('Source changed during review: ' + file);
  }
  for (const { file, updated } of changes) writeFileSync(file, updated);
} else {
  console.log('Dry run only. No files changed.');
}
