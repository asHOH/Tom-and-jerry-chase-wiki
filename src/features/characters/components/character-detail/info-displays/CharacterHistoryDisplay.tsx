import { useMemo, useState } from 'react';

import { cn } from '@/lib/design';
import type { HistoryEntry } from '@/lib/historyUtils';
import { ChangeType } from '@/data/types';
import OfficialUpdateLink from '@/features/shared/history/OfficialUpdateLink';
import Button from '@/components/ui/Button';
import { ChevronDownIcon } from '@/components/icons/CommonIcons';

export default function CharacterHistoryDisplay({ history }: { history: readonly HistoryEntry[] }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const sortedHistory = useMemo(() => {
    return [...history].sort((a, b) => {
      // Sort by year descending
      if (a.year !== b.year) return b.year - a.year;

      // Parse dates and compare (handle "7.24" format and range formats like "12.25-次年1.1")
      const parseDate = (dateStr: string) => {
        // Take only the first date if it's a range
        const firstDate = dateStr.split('-')[0] || dateStr;
        const parts = firstDate.split('.').map(Number);
        return { month: parts[0] || 0, day: parts[1] || 0 };
      };

      const aDate = parseDate(a.date);
      const bDate = parseDate(b.date);

      if (aDate.month !== bDate.month) return bDate.month - aDate.month;
      return bDate.day - aDate.day;
    });
  }, [history]);

  // Don't render if there's no history
  if (sortedHistory.length === 0) {
    return null;
  }

  function getCount(type: ChangeType) {
    return sortedHistory.reduce((count, history) => (history.type == type ? count + 1 : count), 0);
  }

  return (
    <div className='mt-2 text-xs text-gray-600 dark:text-gray-300'>
      <Button
        variant='unstyled'
        type='button'
        onClick={() => setIsExpanded(!isExpanded)}
        className='focus-visible:ring-focus flex min-h-6 cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-gray-900 focus-visible:ring-2 focus-visible:outline-none dark:hover:text-white'
        aria-expanded={isExpanded}
      >
        <span>角色历史记录</span>
        <ChevronDownIcon
          className={cn(
            'h-3 w-3 transition-transform motion-reduce:transition-none',
            isExpanded && 'rotate-180'
          )}
        />
      </Button>

      {isExpanded && (
        <div className='mt-1 pl-2 leading-relaxed'>
          <p>
            {Object.values(ChangeType)
              .map((type) => `${type} ${getCount(type)}`)
              .join(' · ')}
          </p>
          {sortedHistory.some((entry) => entry.noticeUrl) && <p>点击日期查看官方更新公告</p>}
          <ul className='mt-2 space-y-2'>
            {sortedHistory.map((entry, index) => (
              <li key={`${entry.year}-${entry.date}-${entry.type}-${index}`}>
                <div className='flex flex-wrap items-baseline gap-x-2'>
                  <strong>
                    <OfficialUpdateLink
                      year={entry.year}
                      date={entry.date}
                      href={entry.noticeUrl}
                      compact
                    />
                  </strong>
                  <span>
                    {entry.season && `${entry.season} · `}
                    {entry.type === 'new' ? '上线' : entry.type}
                  </span>
                </div>
                {entry.description && <p>{entry.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
