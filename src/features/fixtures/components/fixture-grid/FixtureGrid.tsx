'use client';

import { useMemo } from 'react';

import { getFixtureSourceColors, getFixtureTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { useMobile } from '@/hooks/useMediaQuery';
import { usePublishedRevision } from '@/hooks/usePublishedRevision';
import { fixtures } from '@/data/static';
import type { Fixture, FixtureSourceList, FixtureTypeList } from '@/data/types';
import { catalogTagTooltip } from '@/features/shared/catalog/catalogTagTooltip';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import FixtureCardDisplay from './FixtureCardDisplay';

type Props = {
  description?: string;
  data?: PublishedGameDataByType['fixtures'];
  publishedRevision?: `v1:${string}`;
};

const FIXTURE_TYPE_OPTIONS: FixtureTypeList[] = [
  '平台类',
  '地面类',
  '墙壁类',
  '组件类',
  '流程类',
  'NPC',
  '可交互',
];

const FIXTURE_SOURCE_OPTIONS: FixtureSourceList[] = ['通用组件', '地图组件', '模式组件'];

export default function FixtureClient({ description, data = fixtures, publishedRevision }: Props) {
  usePublishedRevision('fixtures', publishedRevision);
  const types = useCatalogFilter(FIXTURE_TYPE_OPTIONS);
  const sources = useCatalogFilter(FIXTURE_SOURCE_OPTIONS);
  const isMobile = useMobile();

  const [fixturesSnapshot] = useEditableDomain('fixtures', data);
  const filteredFixtures = Object.values(fixturesSnapshot as Record<string, Fixture>).filter(
    (fixture) => types.matches(fixture.type) && sources.matches(fixture.source)
  );

  const fixtureCardNodes = useMemo(() => {
    return filteredFixtures.map((fixture) => (
      <CatalogGridItem key={fixture.name} clip>
        <FixtureCardDisplay fixture={fixture} />
      </CatalogGridItem>
    ));
  }, [filteredFixtures]);

  return (
    <CatalogPageShell
      title='地图组件'
      description={description}
      filters={
        <>
          <FilterRow
            label='类型筛选:'
            {...types.rowProps}
            getOptionLabel={(opt) => (isMobile ? opt.slice(0, 3) : opt)}
            getOptionColors={getFixtureTypeColors}
            renderOption={catalogTagTooltip('fixture')}
          />

          <FilterRow
            label='来源筛选:'
            {...sources.rowProps}
            getOptionLabel={(opt) => (isMobile ? opt.slice(0, 2) : opt)}
            getOptionColors={getFixtureSourceColors}
            renderOption={catalogTagTooltip('fixture')}
          />
        </>
      }
    >
      <CatalogGrid
        items={fixtureCardNodes}
        minItemWidth={150}
        mobileMinItemWidth={110}
        estimatedRowHeight={240}
        mobileEstimatedRowHeight={180}
      />
    </CatalogPageShell>
  );
}
