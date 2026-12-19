import type { PublishedGameDataByType } from '@/lib/gameData/published/types';

import { createSearchQuery, isHanQuery } from './matching';
import { searchSources } from './sources';
import type { SearchResult } from './types';

export type { SearchResult };

let pending: Promise<ReadonlyMap<string, string> | undefined> | undefined;

export function preparePinyinIndex() {
  pending ??= Promise.all([import('./pinyinIndex'), import('@/data/generated/searchPinyin.json')])
    .then(([{ loadPinyinIndex }, { default: data }]) => loadPinyinIndex(data))
    .catch(() => {
      // A failed chunk load must not prevent this search or a later retry.
      pending = undefined;
      return undefined;
    });
  return pending;
}

export async function performSearch(
  query: string,
  gameData: PublishedGameDataByType
): Promise<SearchResult[]> {
  const text = query.trim();
  if (!text) return [];
  const index = isHanQuery(text) ? undefined : await preparePinyinIndex();
  return searchSources(createSearchQuery(text, index), gameData);
}
