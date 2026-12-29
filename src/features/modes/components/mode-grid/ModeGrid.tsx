'use client';

import { getModeTypeColors } from '@/lib/design';
import type { ModeTypeList } from '@/data/types';
import { useCatalogData, type CatalogProps } from '@/features/shared/catalog/useCatalogData';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { NamedCatalogGrid } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import ModeCardDisplay from './ModeCardDisplay';

const MODE_TYPE_OPTIONS: ModeTypeList[] = ['经典模式', '休闲模式', '特殊模式', '限时模式'];

export default function ModeClient({ description, model }: CatalogProps<'modes'>) {
  const types = useCatalogFilter(MODE_TYPE_OPTIONS);

  const modesSnapshot = useCatalogData(model);
  const all = Object.values(modesSnapshot);
  const filteredModes = all.filter((mode) => types.matches(mode.type));

  return (
    <CatalogPageShell
      title='游戏模式'
      description={description}
      descriptionVisibility='desktop'
      results={{
        noun: '游戏模式',
        count: filteredModes.length,
        hasData: all.length > 0,
        onClear: types.clear,
      }}
      filters={
        <FilterRow label='类型筛选:' {...types.rowProps} getOptionColors={getModeTypeColors} />
      }
    >
      <NamedCatalogGrid items={filteredModes} Card={ModeCardDisplay} />
    </CatalogPageShell>
  );
}
