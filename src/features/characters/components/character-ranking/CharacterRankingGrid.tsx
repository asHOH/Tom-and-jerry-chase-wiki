'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import { getCardRankColors } from '@/lib/design';
import { FACTION_FULL_NAMES } from '@/constants/factions';
import { FactionId } from '@/data/types';
import {
  getCharactersWithProperty,
  getPropertyInfo,
  RankableProperty,
  rankCharactersByProperty,
} from '@/features/characters/utils/ranking';
import { useCatalogData, type CatalogProps } from '@/features/shared/catalog/useCatalogData';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import FilterRow from '@/components/ui/FilterRow';
import PageHeader from '@/components/ui/PageHeader';

import CharacterRankingCard from './CharacterRankingCard';
import CharacterRankingTable from './CharacterRankingTable';
import PropertySelector from './PropertySelector';
import { parseTableColumns, type TableColumn } from './tableProperties';

function RankingStat({
  rank,
  value,
  label,
}: {
  rank: 'S' | 'B' | 'C';
  value: string | number;
  label: string;
}) {
  const { color, backgroundColor } = getCardRankColors(rank, false);
  return (
    <div className='rounded-lg p-4' style={{ backgroundColor }}>
      <div className='text-2xl font-bold' style={{ color }}>
        {value}
      </div>
      <div className='text-sm' style={{ color }}>
        {label}
      </div>
    </div>
  );
}

type CharacterRankingGridProps = Pick<CatalogProps<'characters'>, 'model'> & {
  initialProperty: RankableProperty;
};

export default function CharacterRankingGrid({
  initialProperty,
  model,
}: CharacterRankingGridProps) {
  const [selectedProperty, setSelectedProperty] = useState(initialProperty);

  const searchParams = useSearchParams();
  const [view, setView] = useState<'cards' | 'table'>(() =>
    searchParams.get('view') === 'table' ? 'table' : 'cards'
  );
  const [tableColumns, setTableColumns] = useState<TableColumn[]>(() =>
    parseTableColumns(searchParams)
  );

  const factionId = (searchParams.get('faction') ?? undefined) as FactionId | undefined;
  const characters = useCatalogData(model);

  // Get all characters as array and filter by faction if specified
  const allCharacters = useMemo(() => {
    const characterArray = Object.values(characters);
    return factionId
      ? characterArray.filter((char) => char.factionId === factionId)
      : characterArray;
  }, [factionId, characters]);

  const rankedCharacters = useMemo(
    () => rankCharactersByProperty(allCharacters, selectedProperty),
    [allCharacters, selectedProperty]
  );

  // Build a map of characterId -> rank group index based on unique rank buckets
  // Example ranks: 1,1,1,4,4,6,6,6,9 -> groups: 1,1,1 (group 1), 4,4 (group 2), 6,6,6 (group 3), 9+ (group 4)
  const rankGroupIndexById = useMemo(() => {
    const map: Record<string, number> = {};
    if (!rankedCharacters.length) return map;

    // Collect unique ranks in appearance order
    const uniqueRanks: number[] = [];
    let lastRank: number | undefined;
    for (const rc of rankedCharacters) {
      if (lastRank === undefined || rc.rank !== lastRank) {
        uniqueRanks.push(rc.rank);
        lastRank = rc.rank;
      }
    }

    // Assign group index for each character
    for (const rc of rankedCharacters) {
      const idx = uniqueRanks.indexOf(rc.rank);
      // group index is 1-based for first 3 groups; anything beyond is treated as 4 (others)
      const groupIndex = idx >= 0 ? Math.min(idx + 1, 4) : 4;
      map[rc.character.id] = groupIndex;
    }

    return map;
  }, [rankedCharacters]);

  const rankingCardNodes = useMemo(() => {
    return rankedCharacters.map((rankedCharacter, index) => (
      <CatalogGridItem key={rankedCharacter.character.id}>
        <CharacterRankingCard
          rankedCharacter={rankedCharacter}
          {...(rankGroupIndexById[rankedCharacter.character.id]
            ? { rankGroupIndex: rankGroupIndexById[rankedCharacter.character.id] }
            : {})}
          preload={index < 6}
        />
      </CatalogGridItem>
    ));
  }, [rankedCharacters, rankGroupIndexById]);

  const propertyInfo = getPropertyInfo(selectedProperty);
  const charactersWithProperty = useMemo(
    () => getCharactersWithProperty(allCharacters, selectedProperty, factionId),
    [allCharacters, selectedProperty, factionId]
  );

  const first = rankedCharacters[0];
  const last = rankedCharacters.at(-1);
  if (!first || !last) {
    return (
      <div className='space-y-8'>
        <PageHeader title='角色属性排行榜' description='没有角色拥有此属性' className='mb-8' />

        <div className='mx-auto max-w-4xl px-4'>
          <PropertySelector
            currentProperty={selectedProperty}
            factionId={factionId}
            view={view}
            tableColumns={tableColumns}
            onPropertyChange={setSelectedProperty}
          />
        </div>
      </div>
    );
  }

  const average =
    rankedCharacters.reduce((sum, { value }) => sum + value, 0) / rankedCharacters.length;

  return (
    <div className='space-y-8'>
      <PageHeader
        title={
          <>
            {propertyInfo?.label}排行榜
            {factionId && ` - ${FACTION_FULL_NAMES[factionId]}`}
          </>
        }
        description={
          <>
            {propertyInfo?.description}
            {charactersWithProperty.length > 0 && (
              <span className='text-muted-foreground mt-2 block text-sm'>
                共 {charactersWithProperty.length} 个角色拥有此属性
                {propertyInfo?.higherIsBetter === false && ' (数值越低越好)'}
              </span>
            )}
          </>
        }
        className='mb-8'
      />

      {/* Property Selector */}
      <div className='mx-auto max-w-4xl px-4'>
        <PropertySelector
          currentProperty={selectedProperty}
          factionId={factionId}
          view={view}
          tableColumns={tableColumns}
          onPropertyChange={setSelectedProperty}
        />
      </div>

      <FilterRow<'cards' | 'table'>
        label='显示方式:'
        options={['cards', 'table']}
        isActive={(option) => view === option}
        onToggle={setView}
        getOptionLabel={(option) => (option === 'cards' ? '卡片视图' : '表格视图')}
      />

      {view === 'cards' ? (
        <CatalogGrid
          items={rankingCardNodes}
          className='mt-8'
          minItemWidth={160}
          mobileMinItemWidth={120}
          estimatedRowHeight={260}
          mobileEstimatedRowHeight={200}
        />
      ) : (
        <CharacterRankingTable
          rankedCharacters={rankedCharacters}
          selectedProperty={selectedProperty}
          tableColumns={tableColumns}
          onTableColumnsChange={setTableColumns}
          factionId={factionId}
        />
      )}

      <div className='border-border mx-auto max-w-4xl border-t px-4 pt-8'>
        <div className='grid grid-cols-1 gap-4 text-center md:grid-cols-3'>
          <RankingStat
            rank='S'
            value={first.formattedValue}
            label={`最高 (${first.character.id})`}
          />
          <RankingStat rank='C' value={last.formattedValue} label={`最低 (${last.character.id})`} />
          <RankingStat
            rank='B'
            value={Math.round(average * 10) / 10}
            label={propertyInfo?.unit ? `平均 (${propertyInfo.unit})` : '平均'}
          />
        </div>
      </div>
    </div>
  );
}
