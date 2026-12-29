import type { SingleItem, WikiChangeType, WikiYearData } from '@/data/types';

import { compareSingleItem } from './singleItemComparison';

export type WikiHistoryEntry = Readonly<{
  year: number;
  date: string;
  type: WikiChangeType;
  description: string;
}>;

export type PublishedRelatedEntityHistory = Readonly<{
  item: SingleItem;
  history: readonly WikiHistoryEntry[];
}>;

export function selectHistoryEntries(
  wikiHistory: readonly WikiYearData[],
  item: SingleItem
): WikiHistoryEntry[] {
  const result: WikiHistoryEntry[] = [];

  for (const yearData of wikiHistory) {
    for (const event of yearData.events) {
      for (const change of event.details.data?.changes ?? []) {
        if (!compareSingleItem(change.item, item)) continue;
        result.push({
          year: yearData.year,
          date: event.date,
          type: change.changeType,
          description: change.description || event.description,
        });
      }

      for (const batch of event.details.data?.batchChanges ?? []) {
        for (const change of batch.changes) {
          if (!compareSingleItem(change.item, item)) continue;
          result.push({
            year: yearData.year,
            date: event.date,
            type: change.changeType,
            description: change.description || batch.description || event.description,
          });
        }
      }
    }
  }

  return result;
}
