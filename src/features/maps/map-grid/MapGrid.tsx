'use client';

import { useMemo } from 'react';

import { getMapLevelColors, getMapSizeColors, getMapTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { usePublishedRevision } from '@/hooks/usePublishedRevision';
import { maps } from '@/data/static';
import { type Map, type MapSize, type mapTypes, type studyLevel } from '@/data/types';
import { catalogTagTooltip } from '@/features/shared/catalog/catalogTagTooltip';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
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

type Props = {
  description?: string;
  data?: PublishedGameDataByType['maps'];
  publishedRevision?: `v1:${string}`;
};

export default function MapClient({ description, data = maps, publishedRevision }: Props) {
  usePublishedRevision('maps', publishedRevision);
  const types = useCatalogFilter(MAP_TYPE_OPTIONS);
  const sizes = useCatalogFilter(MAP_SIZE_OPTIONS);
  const levels = useCatalogFilter(MAP_LEVEL_OPTIONS);

  const [mapsSnapshot] = useEditableDomain('maps', data);
  const filteredMaps = Object.values(mapsSnapshot as Record<string, Map>).filter(
    (map) =>
      types.matches(map.type) &&
      sizes.matches(map.size) &&
      levels.matches(map.studyLevelUnlock || '其它')
  );

  const mapCardNodes = useMemo(() => {
    return filteredMaps.map((map) => (
      <CatalogGridItem key={map.name} clip>
        <MapCardDisplay map={map} />
      </CatalogGridItem>
    ));
  }, [filteredMaps]);

  return (
    <CatalogPageShell
      title='地图'
      description={description ?? ''}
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
      <CatalogGrid
        items={mapCardNodes}
        minItemWidth={150}
        mobileMinItemWidth={110}
        estimatedRowHeight={240}
        mobileEstimatedRowHeight={180}
      />
    </CatalogPageShell>
  );
}
