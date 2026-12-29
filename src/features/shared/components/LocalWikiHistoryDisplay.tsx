import { selectHistoryEntries } from '@/lib/wikiHistoryEntries';
import type { SingleItem } from '@/data/types';
import { wikiHistoryData } from '@/data/wikiHistory';

import { WikiHistoryDisplay } from './SingleItemWikiHistoryDisplay';

export default function LocalWikiHistoryDisplay({ singleItem }: { singleItem: SingleItem }) {
  const history = selectHistoryEntries(wikiHistoryData, singleItem);
  return <WikiHistoryDisplay entries={history} unavailable={false} />;
}
