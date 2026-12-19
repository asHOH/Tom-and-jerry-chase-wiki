/** @jest-environment node */
import * as baseline from '@/data/static';

import { convertToPinyin } from '../pinyinUtils';
import { performSearch } from './index';
import { searchItems } from './items';
import { loadPinyinIndex, pinyinDigest, type PinyinIndex } from './pinyinIndex';
import type { searchSources } from './sources';

jest.mock('@/data/static', () => ({ items: { cat: { name: '🐱猫' }, city: { name: '重庆' } } }));
jest.mock('../pinyinUtils', () => {
  const actual = jest.requireActual<typeof import('../pinyinUtils')>('../pinyinUtils');
  return { ...actual, convertToPinyin: jest.fn(actual.convertToPinyin) };
});
jest.mock('./sources', () => ({
  searchSources: (...[query, data]: Parameters<typeof searchSources>) =>
    searchItems(query, data.items),
}));

let mockIndex: PinyinIndex;
jest.mock('../../data/generated/searchPinyin.json', () => mockIndex, { virtual: true });

it('searches contextual and full readings, converting only newly published text', async () => {
  mockIndex = {
    digest: await pinyinDigest(['重庆', '🐱猫']),
    readings: { 重: 'zhong', 庆: 'qing' },
    corrections: { 0: [[0, 'chong']], 1: '🐱mao' },
  };
  await expect(performSearch('chongqing', baseline)).resolves.toMatchObject([
    { title: '重庆', priority: 41 },
  ]);
  await expect(performSearch('mao', baseline)).resolves.toMatchObject([{ title: '🐱猫' }]);
  const items = { ...baseline.items, city: { ...baseline.items.city!, name: '重庆市' } };
  await expect(performSearch('chongqing', { ...baseline, items })).resolves.toMatchObject([
    { title: '重庆市', priority: 40 },
  ]);
  expect(jest.mocked(convertToPinyin).mock.calls).toEqual([['重庆市']]);
});

it('rejects positional readings for a different corpus of the same size', async () => {
  await expect(
    loadPinyinIndex({
      digest: await pinyinDigest(['重阳', '🐱猫']),
      readings: {},
      corrections: { 0: 'chongyang' },
    })
  ).resolves.toBeUndefined();
});
