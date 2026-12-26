'use client';

import { useId, useMemo, useRef, useState } from 'react';

import { getCardRankColors, getFactionButtonColors } from '@/lib/design';
import { createRankFilter, RANK_OPTIONS, useFilterState } from '@/lib/filterUtils';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import { sortCardsByRank } from '@/lib/sortingUtils';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { usePublishedRevision } from '@/hooks/usePublishedRevision';
import { useAppContext } from '@/context/AppContext';
import { useEditMode } from '@/context/EditModeContext';
import { FACTION_FULL_NAMES } from '@/constants/factions';
import { cards } from '@/data/static';
import type { FactionId } from '@/data/types';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import ClearFiltersButton from '@/components/ui/ClearFiltersButton';
import FilterLabel from '@/components/ui/FilterLabel';
import FilterRow from '@/components/ui/FilterRow';

import CostRangeSlider from './CostRangeSlider';
import KnowledgeCardDisplay from './KnowledgeCardDisplay';

const COST_LIMITS: [number, number] = [2, 7];

type Props = {
  description?: string;
  data?: PublishedGameDataByType['cards'];
  publishedRevision?: `v1:${string}`;
};

export default function KnowledgeCardGrid({ description, data = cards, publishedRevision }: Props) {
  usePublishedRevision('cards', publishedRevision);
  const { isEditMode } = useEditMode();
  const [cardsEditSnapshot] = useEditableDomain('cards', data);
  const {
    selectedFilters: selectedRanks,
    toggleFilter: toggleRankFilter,
    hasFilter: hasRankFilter,
    clearFilters: clearRankFilters,
  } = useFilterState<string>();
  const [costRange, setCostRange] = useState(COST_LIMITS);
  const [selectedFaction, setSelectedFaction] = useState<FactionId | null>(null);
  const costLabelId = useId();
  const lowerInputRef = useRef<HTMLInputElement>(null);
  const { handleSelectCard } = useAppContext();

  const sourceCards = Object.values(isEditMode ? cardsEditSnapshot : data);
  const filteredAndSortedCards = sortCardsByRank(
    sourceCards
      .filter(createRankFilter(selectedRanks))
      .filter((card) => card.cost >= costRange[0] && card.cost <= costRange[1])
      .filter((card) => !selectedFaction || card.factionId === selectedFaction)
  );

  const clearFilters = () => {
    setSelectedFaction(null);
    clearRankFilters();
    setCostRange(COST_LIMITS);
    lowerInputRef.current?.focus();
  };

  const cardNodes = useMemo(() => {
    return filteredAndSortedCards.map((card, index) => (
      <CatalogGridItem key={card.id}>
        <KnowledgeCardDisplay
          id={card.id}
          name={card.id}
          rank={card.rank}
          cost={card.cost}
          imageUrl={card.imageUrl}
          onClick={handleSelectCard}
          preload={index < 6}
        />
      </CatalogGridItem>
    ));
  }, [filteredAndSortedCards, handleSelectCard]);

  return (
    <CatalogPageShell
      title='知识卡'
      description={description ?? ''}
      filters={
        <>
          <FilterRow<FactionId>
            label='阵营筛选:'
            options={['cat', 'mouse'] as const}
            isActive={(opt) => selectedFaction === opt}
            onToggle={(opt) => setSelectedFaction(selectedFaction === opt ? null : opt)}
            getOptionLabel={(opt) => FACTION_FULL_NAMES[opt]}
            getOptionColors={getFactionButtonColors}
          />

          <FilterRow<string>
            label='等级筛选:'
            options={RANK_OPTIONS}
            isActive={(opt) => hasRankFilter(opt)}
            onToggle={(opt) => toggleRankFilter(opt)}
            getOptionLabel={(opt) => (
              <>
                <span className='sr-only'>{opt}级</span>
                <span aria-hidden='true'>
                  {opt}
                  <span className='hidden sm:inline'>级</span>
                </span>
              </>
            )}
            getOptionColors={(opt) => getCardRankColors(opt, false)}
          />

          <div
            className='filter-section mt-1 flex items-center justify-center gap-2 md:mt-4'
            role='group'
            aria-labelledby={costLabelId}
          >
            <FilterLabel id={costLabelId} full='费用筛选:' />
            <CostRangeSlider
              lowerInputRef={lowerInputRef}
              min={COST_LIMITS[0]}
              max={COST_LIMITS[1]}
              value={costRange}
              onChange={setCostRange}
              className='max-w-md min-w-0 px-2 text-gray-700 dark:text-gray-300'
            />
          </div>
        </>
      }
    >
      {cardNodes.length === 0 ? (
        <div className='space-y-3 py-8 text-center'>
          <p role='status' className='text-muted-foreground'>
            {sourceCards.length ? '没有符合条件的知识卡' : '暂无知识卡'}
          </p>
          {sourceCards.length > 0 && <ClearFiltersButton onClick={clearFilters} />}
        </div>
      ) : (
        <CatalogGrid
          items={cardNodes}
          minItemWidth={150}
          mobileMinItemWidth={110}
          estimatedRowHeight={240}
          mobileEstimatedRowHeight={180}
        />
      )}
    </CatalogPageShell>
  );
}
