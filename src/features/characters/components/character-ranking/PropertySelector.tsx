'use client';

import { useRouter } from 'next/navigation';

import { getFactionButtonColors } from '@/lib/design';
import { FACTION_FULL_NAMES } from '@/constants/factions';
import type { FactionId } from '@/data/types';
import {
  getPropertiesForFaction,
  type PropertyInfo,
  type RankableProperty,
} from '@/features/characters/utils/ranking';
import FilterRow from '@/components/ui/FilterRow';
import Tooltip from '@/components/ui/Tooltip';

import type { TableColumn } from './tableProperties';

interface PropertySelectorProps {
  currentProperty: RankableProperty;
  factionId?: FactionId | undefined;
  view?: 'cards' | 'table';
  tableColumns?: readonly TableColumn[];
  onPropertyChange: (property: RankableProperty) => void;
}

function PropertySelector({
  currentProperty,
  factionId,
  view = 'cards',
  tableColumns = ['rank', 'character', 'rankingValue'],
  onPropertyChange,
}: PropertySelectorProps) {
  const router = useRouter();

  const availableProperties = getPropertiesForFaction(factionId);

  // Group properties by category
  const commonProperties = availableProperties.filter((prop) => !prop.faction);
  const factionSpecificProperties = availableProperties.filter((prop) => prop.faction);

  const rankingUrl = (property: RankableProperty, faction: FactionId | undefined) => {
    const params = new URLSearchParams();
    if (faction) params.set('faction', faction);
    if (view === 'table') params.set('view', 'table');
    params.set('layout', 'custom');
    tableColumns.forEach((key) => params.append('column', key));
    return `/ranks/${property}?${params}`;
  };

  const handlePropertySelect = (property: RankableProperty) => {
    onPropertyChange(property);
    router.push(rankingUrl(property, factionId), { scroll: false });
  };

  const propertyRow = (label: string, properties: readonly PropertyInfo[]) => (
    <FilterRow
      label={label}
      options={properties.map(({ key }) => key)}
      isActive={(key) => key === currentProperty}
      onToggle={handlePropertySelect}
      getOptionLabel={(key) => {
        const property = properties.find((option) => option.key === key)!;
        return (
          <Tooltip content={property.description} className='cursor-pointer border-none'>
            {property.label}
          </Tooltip>
        );
      }}
    />
  );

  const exclusiveProperty = factionSpecificProperties.find((p) => p.key === currentProperty);

  return (
    <div className='space-y-8 dark:text-slate-200'>
      <header className='mb-8 space-y-4 px-4 text-center'>
        {/* Filters wrapper */}
        <div className='mx-auto w-full max-w-2xl space-y-0 md:px-2'>
          {propertyRow('通用属性:', commonProperties)}
          {factionSpecificProperties.length > 0 &&
            propertyRow(
              factionId === 'cat' || factionId === 'mouse'
                ? `${FACTION_FULL_NAMES[factionId]}专属:`
                : '阵营专属:',
              factionSpecificProperties
            )}

          {/* 阵营筛选 */}
          <FilterRow<'all' | FactionId>
            label='阵营筛选:'
            options={['all', 'cat', 'mouse']}
            isActive={(opt) => (opt === 'all' ? !factionId : factionId === opt)}
            onToggle={(opt) => {
              router.push(rankingUrl(currentProperty, opt === 'all' ? undefined : opt));
            }}
            getOptionLabel={(opt) => (opt === 'all' ? '全部角色' : `仅${FACTION_FULL_NAMES[opt]}`)}
            getOptionColors={(opt) => (opt !== 'all' ? getFactionButtonColors(opt) : undefined)}
            getButtonDisabled={(opt) => !!exclusiveProperty && opt !== 'all' && factionId !== opt}
          />
          {exclusiveProperty?.faction && (
            <p className='text-muted-foreground mt-2 text-sm text-balance'>
              {exclusiveProperty.label}仅限{FACTION_FULL_NAMES[exclusiveProperty.faction]}
              ，选通用属性可切换阵营。
            </p>
          )}
        </div>
      </header>
    </div>
  );
}

export default PropertySelector;
