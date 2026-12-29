'use client';

import { getModeTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { usePublishedRevision } from '@/hooks/usePublishedRevision';
import { modes } from '@/data/static';
import type { ModeTypeList } from '@/data/types';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { NamedCatalogGrid } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import ModeCardDisplay from './ModeCardDisplay';

type Props = {
  description?: string;
  data?: PublishedGameDataByType['modes'];
  publishedRevision?: `v1:${string}`;
};

const MODE_TYPE_OPTIONS: ModeTypeList[] = ['经典模式', '休闲模式', '特殊模式', '限时模式'];

export default function ModeClient({ description, data = modes, publishedRevision }: Props) {
  usePublishedRevision('modes', publishedRevision);
  const types = useCatalogFilter(MODE_TYPE_OPTIONS);

  const [modesSnapshot] = useEditableDomain('modes', data);
  const filteredModes = Object.values(modesSnapshot).filter((mode) => types.matches(mode.type));

  return (
    <CatalogPageShell
      title='游戏模式'
      description={description}
      descriptionVisibility='desktop'
      filters={
        <FilterRow label='类型筛选:' {...types.rowProps} getOptionColors={getModeTypeColors} />
      }
    >
      <NamedCatalogGrid items={filteredModes} Card={ModeCardDisplay} />
    </CatalogPageShell>
  );
}
