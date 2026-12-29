'use client';

import { getFixtureSourceColors, getFixtureTypeColors } from '@/lib/design';
import { useMobile } from '@/hooks/useMediaQuery';
import type { FixtureSourceList, FixtureTypeList } from '@/data/types';
import { catalogTagTooltip } from '@/features/shared/catalog/catalogTagTooltip';
import { useCatalogData, type CatalogProps } from '@/features/shared/catalog/useCatalogData';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { NamedCatalogGrid } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import FixtureCardDisplay from './FixtureCardDisplay';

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

export default function FixtureClient({ description, model }: CatalogProps<'fixtures'>) {
  const types = useCatalogFilter(FIXTURE_TYPE_OPTIONS);
  const sources = useCatalogFilter(FIXTURE_SOURCE_OPTIONS);
  const isMobile = useMobile();

  const fixturesSnapshot = useCatalogData(model);
  const all = Object.values(fixturesSnapshot);
  const filteredFixtures = all.filter(
    (fixture) => types.matches(fixture.type) && sources.matches(fixture.source)
  );

  return (
    <CatalogPageShell
      title='地图组件'
      description={description}
      results={{
        noun: '地图组件',
        count: filteredFixtures.length,
        hasData: all.length > 0,
        onClear: () => {
          types.clear();
          sources.clear();
        },
      }}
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
      <NamedCatalogGrid items={filteredFixtures} Card={FixtureCardDisplay} />
    </CatalogPageShell>
  );
}
