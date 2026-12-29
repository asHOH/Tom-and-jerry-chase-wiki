'use client';

import { createContext, useContext, type ReactNode } from 'react';

import { compareSingleItem } from '@/lib/singleItemComparison';
import type { PublishedRelatedEntityHistory, WikiHistoryEntry } from '@/lib/wikiHistoryEntries';
import type { SingleItem } from '@/data/types';

export type PublishedEntityHistory = Readonly<{
  entries: readonly WikiHistoryEntry[];
  unavailable: boolean;
}>;

type PublishedEntityHistoryContextValue = Readonly<{
  item: SingleItem;
  history: PublishedEntityHistory;
  relatedHistory: readonly PublishedRelatedEntityHistory[];
}>;

const PublishedEntityHistoryContext = createContext<PublishedEntityHistoryContextValue | null>(
  null
);

export function PublishedEntityHistoryProvider({
  children,
  history,
  item,
  relatedHistory = [],
}: {
  children: ReactNode;
  history: PublishedEntityHistory;
  item: SingleItem;
  relatedHistory?: readonly PublishedRelatedEntityHistory[];
}) {
  return (
    <PublishedEntityHistoryContext.Provider value={{ item, history, relatedHistory }}>
      {children}
    </PublishedEntityHistoryContext.Provider>
  );
}

export function usePublishedEntityHistory(item: SingleItem): PublishedEntityHistory | null {
  const publishedHistory = useContext(PublishedEntityHistoryContext);
  if (!publishedHistory) return null;

  if (compareSingleItem(publishedHistory.item, item)) return publishedHistory.history;

  const related = publishedHistory.relatedHistory.find((entry) =>
    compareSingleItem(entry.item, item)
  );
  return related
    ? { entries: related.history, unavailable: publishedHistory.history.unavailable }
    : null;
}
