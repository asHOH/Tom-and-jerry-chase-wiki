import { version } from 'pinyin-pro/package.json';

import * as baseline from '@/data/static';

import { PINYIN_OPTIONS } from '../pinyinUtils';
import { searchSources } from './sources';

export type PinyinIndex = {
  digest: number[];
  readings: Record<string, string>;
  corrections: Record<number, [number, string][] | string>;
};

// Visit the same fields as an alphabetic search, without pruning lower-priority fields.
// Detailed buff descriptions are literal-only and never need a pronunciation.
export async function collectPinyinTexts() {
  const texts = new Set<string>();
  await searchSources(
    {
      lowerCaseQuery: '\0',
      pinyinQuery: 'a',
      matchFields: async (fields) => {
        for (const [text] of fields) if (text) texts.add(text);
        return undefined;
      },
    },
    baseline
  );
  return [...texts].sort();
}

export async function pinyinDigest(texts: string[]) {
  const input = JSON.stringify([version, PINYIN_OPTIONS, texts]);
  return Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input)))
  );
}

export async function loadPinyinIndex(data: PinyinIndex) {
  if (!globalThis.crypto?.subtle) return undefined;
  const texts = await collectPinyinTexts();
  // Corrections are positional only within the exact bundled corpus, never a live snapshot.
  const digest = await pinyinDigest(texts);
  if (digest.some((byte, i) => byte !== data.digest[i])) return undefined;

  const byCode = new Array<string>(65536);
  for (const [letter, reading] of Object.entries(data.readings))
    byCode[letter.charCodeAt(0)] = reading;
  const index = new Map<string, string>();
  let batch = 0;
  for (const [position, text] of texts.entries()) {
    const corrections = data.corrections[position];
    if (typeof corrections === 'string') {
      index.set(text, corrections);
      continue;
    }
    const tokens = new Array<string>(text.length);
    for (let i = 0; i < text.length; i++) tokens[i] = byCode[text.charCodeAt(i)] ?? text[i]!;
    if (corrections) for (const [i, reading] of corrections) tokens[i] = reading;
    index.set(text, tokens.join(''));

    // Let input and paint run between batches during the search debounce.
    batch += text.length;
    if (batch >= 32_000) {
      batch = 0;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  return index;
}
