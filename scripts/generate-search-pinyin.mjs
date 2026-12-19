import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createJiti } from 'jiti';
import { pinyin } from 'pinyin-pro';

const jiti = createJiti(import.meta.url, {
  alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) },
});
const { collectPinyinTexts, loadPinyinIndex, pinyinDigest } = jiti(
  '../src/lib/searchUtils/pinyinIndex.ts'
);
const { PINYIN_OPTIONS, convertToPinyin } = jiti('../src/lib/pinyinUtils.ts');
const texts = await collectPinyinTexts();
const readings = {};
const corrections = {};
for (const [position, text] of texts.entries()) {
  const actual = pinyin(text, PINYIN_OPTIONS);
  // Supplementary characters and non-aligned output cannot use UTF-16 offsets.
  if (actual.length !== text.length || /[\uD800-\uDFFF]/.test(text)) {
    corrections[position] = actual.join('');
    continue;
  }
  for (let i = 0; i < text.length; i++) {
    const letter = text[i];
    const reading = (readings[letter] ??= pinyin(letter, PINYIN_OPTIONS).join(''));
    if (actual[i] !== reading) (corrections[position] ??= []).push([i, actual[i]]);
  }
}
for (const letter in readings) if (readings[letter] === letter) delete readings[letter];

const json = JSON.stringify({ digest: await pinyinDigest(texts), readings, corrections });
// Verify the serialized representation with the browser decoder and the live fallback.
const decoded = await loadPinyinIndex(JSON.parse(json));
assert.equal(decoded?.size, texts.length);
for (const text of texts) assert.equal(decoded.get(text), await convertToPinyin(text), text);
await writeFile(new URL('../src/data/generated/searchPinyin.json', import.meta.url), json);
console.log('Verified pinyin for ' + texts.length + ' search fields.');
