'use client';

import { useMemo } from 'react';

import { getFactionButtonColors, getItemSourceColors, getItemTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { useMobile } from '@/hooks/useMediaQuery';
import { usePublishedRevision } from '@/hooks/usePublishedRevision';
import { FACTION_FULL_NAMES, FACTION_NAMES } from '@/constants/factions';
import { items } from '@/data/static';
import type { FactionId, Item, Itemsourcelist, Itemtypelist } from '@/data/types';
import { catalogTagTooltip } from '@/features/shared/catalog/catalogTagTooltip';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import ItemCardDisplay from './ItemCardDisplay';

type Props = {
  description?: string;
  data?: PublishedGameDataByType['items'];
  publishedRevision?: `v1:${string}`;
};

const ITEM_TYPE_OPTIONS: Itemtypelist[] = [
  '投掷类',
  '手持类',
  '物件类',
  '食物类',
  '流程类',
  '特殊类',
];
const ITEM_SOURCE_OPTIONS: Itemsourcelist[] = ['常规道具', '地图道具'];

export default function ItemClient({ description, data = items, publishedRevision }: Props) {
  usePublishedRevision('items', publishedRevision);
  const types = useCatalogFilter(ITEM_TYPE_OPTIONS);
  const sources = useCatalogFilter(ITEM_SOURCE_OPTIONS);
  const factions = useCatalogFilter<FactionId | 'none'>(['cat', 'mouse', 'none']);
  const isMobile = useMobile();

  const [itemsSnapshot] = useEditableDomain('items', data);
  const filteredItems = Object.values(itemsSnapshot as Record<string, Item>).filter(
    (item) =>
      types.matches(item.itemtype) &&
      sources.matches(item.itemsource) &&
      factions.matches(item.factionId ?? 'none')
  );

  const itemCardNodes = useMemo(() => {
    return filteredItems.map((item) => (
      <CatalogGridItem key={item.name} clip>
        <ItemCardDisplay item={item} />
      </CatalogGridItem>
    ));
  }, [filteredItems]);

  return (
    <CatalogPageShell
      title='道具'
      description={description}
      filters={
        <>
          <FilterRow
            label='类型筛选:'
            {...types.rowProps}
            getOptionLabel={(opt) => (isMobile ? opt.slice(0, 2) : opt)}
            getOptionColors={getItemTypeColors}
            renderOption={catalogTagTooltip('item')}
          />

          <FilterRow
            label='来源筛选:'
            {...sources.rowProps}
            getOptionLabel={(opt) => (isMobile ? opt.slice(0, 2) : opt)}
            getOptionColors={getItemSourceColors}
            renderOption={catalogTagTooltip('item')}
          />

          <FilterRow
            label='阵营筛选（多选）:'
            {...factions.rowProps}
            activeTone={(f) => (f === 'none' ? 'strongNeutral' : 'default')}
            getOptionLabel={(f) =>
              f === 'none' ? '通用' : `${isMobile ? FACTION_NAMES[f] : FACTION_FULL_NAMES[f]}专用`
            }
            getOptionColors={(f) => (f !== 'none' ? getFactionButtonColors(f) : undefined)}
          />
        </>
      }
    >
      <CatalogGrid
        items={itemCardNodes}
        minItemWidth={150}
        mobileMinItemWidth={110}
        estimatedRowHeight={240}
        mobileEstimatedRowHeight={180}
      />
    </CatalogPageShell>
  );
}
