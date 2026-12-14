import { historyData } from '@/data/history';
import { officialUpdateNotices } from '@/data/officialUpdateNotices';
import { ChangeType } from '@/data/types';

export type HistoryEntry = {
  year: number;
  date: string;
  season: string;
  type: 'new' | ChangeType;
  description?: string;
  noticeUrl?: string | undefined;
};

export function getHistory(names: string[]): HistoryEntry[] {
  const history: HistoryEntry[] = [];
  let season: string = '';

  for (const yearData of historyData) {
    for (const event of yearData.events) {
      const noticeUrl = officialUpdateNotices[yearData.year]?.[event.date];
      if (event.details.milestone?.endsWith('开始')) {
        season = event.details.milestone.slice(0, -2);
      }

      if (event.details.testPhaseInfo?.endsWith('开始')) {
        season = event.details.testPhaseInfo.slice(0, -2);
      }

      if (
        event.details.content?.newCharacters?.some((name) => names.includes(name)) ||
        event.details.content?.newItems?.some((name) => names.includes(name)) ||
        event.details.content?.newKnowledgeCards?.some((name) => names.includes(name))
      ) {
        history.push({
          year: yearData.year,
          date: event.date,
          season,
          type: 'new',
          description: event.description,
          noticeUrl,
        });
      }

      if (event.details.balance?.characterChanges) {
        for (const change of event.details.balance.characterChanges) {
          if (names.includes(change.name)) {
            history.push({
              year: yearData.year,
              date: event.date,
              season,
              type: change.changeType,
              description: event.description,
              noticeUrl,
            });
          }
        }
      }
    }
  }

  return history;
}
