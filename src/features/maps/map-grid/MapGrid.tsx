'use client';

import { getMapLevelColors, getMapSizeColors, getMapTypeColors } from '@/lib/design';
import type { MapSize, mapTypes, studyLevel } from '@/data/types';
import { catalogTagTooltip } from '@/features/shared/catalog/catalogTagTooltip';
import { useCatalogData, type CatalogProps } from '@/features/shared/catalog/useCatalogData';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { NamedCatalogGrid } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import MapCardDisplay from './MapCardDisplay';

const MAP_TYPE_OPTIONS: mapTypes[] = ['常规地图', '娱乐地图', '广场地图'];
const MAP_SIZE_OPTIONS: MapSize[] = ['微型', '小型', '中型', '大型'];
const MAP_LEVEL_OPTIONS: (studyLevel | '其它')[] = [
  '见习学业',
  '高级学业',
  '特级学业',
  '大师学业',
  '其它',
];

export default function MapClient({ description, model }: CatalogProps<'maps'>) {
  const types = useCatalogFilter(MAP_TYPE_OPTIONS);
  const sizes = useCatalogFilter(MAP_SIZE_OPTIONS);
  const levels = useCatalogFilter(MAP_LEVEL_OPTIONS);

  const mapsSnapshot = useCatalogData(model);
  const all = Object.values(mapsSnapshot);
  const filteredMaps = all.filter(
    (map) =>
      types.matches(map.type) &&
      sizes.matches(map.size) &&
      levels.matches(map.studyLevelUnlock || '其它')
  );

  return (
    <CatalogPageShell
      title='地图'
      description={description ?? ''}
      results={{
        noun: '地图',
        count: filteredMaps.length,
        hasData: all.length > 0,
        onClear: () => {
          types.clear();
          sizes.clear();
          levels.clear();
        },
      }}
      filters={
        <>
          <FilterRow
            label='地图类型:'
            {...types.rowProps}
            getOptionColors={getMapTypeColors}
            renderOption={catalogTagTooltip('map')}
          />

          <FilterRow label='地图规模:' {...sizes.rowProps} getOptionColors={getMapSizeColors} />

          <FilterRow label='解锁等级:' {...levels.rowProps} getOptionColors={getMapLevelColors} />
        </>
      }
    >
      <NamedCatalogGrid items={filteredMaps} Card={MapCardDisplay} />
    </CatalogPageShell>
  );
}
