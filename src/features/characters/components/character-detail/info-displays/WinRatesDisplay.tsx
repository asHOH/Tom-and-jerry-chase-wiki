'use client';

import { useMemo, useState } from 'react';

import { cn } from '@/lib/design';
import { useEditableEntity } from '@/hooks/useEditableGameData';
import { CharacterWinRateEntry, getCharacterWinRates } from '@/data/winRates';
import Button from '@/components/ui/Button';
import { ChevronDownIcon } from '@/components/icons/CommonIcons';

import { usePublishedCharacter } from '../PublishedCharacterContext';

interface WinRatesDisplayProps {
  characterName: string;
}

export default function WinRatesDisplay({ characterName }: WinRatesDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const publishedCharacter = usePublishedCharacter(characterName);
  const [character] = useEditableEntity(
    { entityType: 'characters', entityId: characterName },
    publishedCharacter
  )!;

  const winRates = useMemo(
    () => getCharacterWinRates([characterName, ...(character.aliases ?? [])], character.factionId),
    [character, characterName]
  );

  const groupedByTimeRange = useMemo(() => {
    const groups: Record<string, CharacterWinRateEntry[]> = {};
    for (const entry of winRates) {
      const arr = groups[entry.timeRange] ?? (groups[entry.timeRange] = []);
      arr.push(entry);
    }
    return groups;
  }, [winRates]);

  if (winRates.length === 0) {
    return null;
  }

  return (
    <div className='text-muted-foreground mt-2 text-xs'>
      <Button
        variant='unstyled'
        type='button'
        onClick={() => setIsExpanded(!isExpanded)}
        className='focus-visible:ring-focus hover:text-foreground flex min-h-6 cursor-pointer items-center gap-1 rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none'
        aria-expanded={isExpanded}
      >
        <span>胜率数据</span>
        <ChevronDownIcon
          className={cn(
            'h-3 w-3 transition-transform motion-reduce:transition-none',
            isExpanded && 'rotate-180'
          )}
        />
      </Button>

      {isExpanded && (
        <div className='mt-2 space-y-3 pl-2'>
          {Object.entries(groupedByTimeRange).map(([timeRange, entries]) => (
            <div key={timeRange}>
              <div className='mb-1 font-medium text-gray-500 dark:text-gray-400'>{timeRange}</div>
              <ul className='space-y-1'>
                {entries.map((entry, index) => (
                  <li key={`${entry.rank}-${index}`} className='flex flex-wrap gap-x-2'>
                    <span className='text-gray-500 dark:text-gray-400'>{entry.rank}</span>
                    <span>
                      胜率:{' '}
                      <strong className='text-blue-600 dark:text-blue-400'>{entry.winRate}</strong>
                    </span>
                    <span>
                      选用: <strong>{entry.pickRate}</strong>
                    </span>
                    {entry.banRate && (
                      <span>
                        禁用: <strong>{entry.banRate}</strong>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
