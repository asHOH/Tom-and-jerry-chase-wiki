'use client';

import { useMemo, useState } from 'react';

import { getFactionButtonColors } from '@/lib/design';
import { FACTION_FULL_NAMES } from '@/constants/factions';
import type { FactionId } from '@/data/types';
import { useCatalogData, type CatalogProps } from '@/features/shared/catalog/useCatalogData';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import EntityCardFrame from '@/components/ui/EntityCardFrame';
import FilterRow from '@/components/ui/FilterRow';
import GameImage from '@/components/ui/GameImage';

export default function SpecialSkillClient({ description, model }: CatalogProps<'specialSkills'>) {
  const [selectedFaction, setSelectedFaction] = useState<FactionId | null>(null);

  const specialSkillsSnapshot = useCatalogData(model);
  const allSkills = [
    ...Object.values(specialSkillsSnapshot.cat),
    ...Object.values(specialSkillsSnapshot.mouse),
  ];

  const filteredSkills = selectedFaction
    ? allSkills.filter((skill) => skill.factionId === selectedFaction)
    : allSkills;

  const skillCardNodes = useMemo(() => {
    return filteredSkills.map((skill) => (
      <CatalogGridItem key={skill.factionId + skill.name}>
        <EntityCardFrame
          variant='catalog'
          href={`/special-skills/${encodeURIComponent(skill.factionId)}/${encodeURIComponent(skill.name)}`}
          aria-label={`查看${skill.name}特技详情`}
        >
          <GameImage
            src={skill.imageUrl}
            alt=''
            size='SPECIAL_SKILL_CARD'
            className='h-32 w-auto hover:scale-105 md:h-auto'
          />
          <div className='px-3 pt-1 pb-3 text-center'>
            <div className='font-semibold dark:text-white'>{skill.name}</div>
          </div>
        </EntityCardFrame>
      </CatalogGridItem>
    ));
  }, [filteredSkills]);

  return (
    <CatalogPageShell
      title='特技'
      description={description ?? ''}
      results={{
        noun: '特技',
        count: filteredSkills.length,
        hasData: allSkills.length > 0,
        onClear: () => setSelectedFaction(null),
      }}
      filters={
        <FilterRow<FactionId>
          label='阵营筛选:'
          options={['cat', 'mouse']}
          isActive={(f) => selectedFaction === f}
          onToggle={(f) => setSelectedFaction(selectedFaction === f ? null : f)}
          getOptionLabel={(f) => FACTION_FULL_NAMES[f]}
          getOptionColors={getFactionButtonColors}
        />
      }
    >
      <CatalogGrid
        items={skillCardNodes}
        minItemWidth={150}
        mobileMinItemWidth={110}
        estimatedRowHeight={240}
        mobileEstimatedRowHeight={180}
      />
    </CatalogPageShell>
  );
}
