'use client';

import { getFactionButtonColors, getItemSourceColors, getItemTypeColors } from '@/lib/design';
import { useMobile } from '@/hooks/useMediaQuery';
import { FACTION_FULL_NAMES, FACTION_NAMES } from '@/constants/factions';
import type { FactionId, Itemsourcelist, Itemtypelist } from '@/data/types';
import { catalogTagTooltip } from '@/features/shared/catalog/catalogTagTooltip';
import { useCatalogData, type CatalogProps } from '@/features/shared/catalog/useCatalogData';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { NamedCatalogGrid } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import ItemCardDisplay from './ItemCardDisplay';

const ITEM_TYPE_OPTIONS: Itemtypelist[] = [
  '投掷类',
  '手持类',
  '物件类',
  '食物类',
  '流程类',
  '特殊类',
];
const ITEM_SOURCE_OPTIONS: Itemsourcelist[] = ['常规道具', '地图道具'];

export default function ItemClient({ description, model }: CatalogProps<'items'>) {
  const types = useCatalogFilter(ITEM_TYPE_OPTIONS);
  const sources = useCatalogFilter(ITEM_SOURCE_OPTIONS);
  const factions = useCatalogFilter<FactionId | 'none'>(['cat', 'mouse', 'none']);
  const isMobile = useMobile();

  const itemsSnapshot = useCatalogData(model);
  const all = Object.values(itemsSnapshot);
  const filteredItems = all.filter(
    (item) =>
      types.matches(item.itemtype) &&
      sources.matches(item.itemsource) &&
      factions.matches(item.factionId ?? 'none')
  );

  return (
    <CatalogPageShell
      title='道具'
      description={description}
      results={{
        noun: '道具',
        count: filteredItems.length,
        hasData: all.length > 0,
        onClear: () => {
          types.clear();
          sources.clear();
          factions.clear();
        },
      }}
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
      <NamedCatalogGrid items={filteredItems} Card={ItemCardDisplay} />
    </CatalogPageShell>
  );
}
