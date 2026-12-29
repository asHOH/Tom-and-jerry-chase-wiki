'use client';

import { useMemo, useState } from 'react';

import { getFactionButtonColors } from '@/lib/design';
import { FACTION_FULL_NAMES } from '@/constants/factions';
import type { FactionId } from '@/data/types';
import { useCatalogData, type CatalogProps } from '@/features/shared/catalog/useCatalogData';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';

import AchievementCardDisplay from './AchievementCardDisplay';

export default function AchievementGrid({ model }: CatalogProps<'achievements'>) {
  const [selectedFaction, setSelectedFaction] = useState<FactionId | null>(null);

  const achievementsSnapshot = useCatalogData(model);
  const achievementCardNodes = useMemo(() => {
    const filteredAchievements = selectedFaction
      ? Object.values(achievementsSnapshot[selectedFaction])
      : [...Object.values(achievementsSnapshot.cat), ...Object.values(achievementsSnapshot.mouse)];
    return filteredAchievements.map((achievement) => (
      <CatalogGridItem key={`${achievement.factionId}-${achievement.name}`}>
        <AchievementCardDisplay achievement={achievement} />
      </CatalogGridItem>
    ));
  }, [achievementsSnapshot, selectedFaction]);

  return (
    <CatalogPageShell
      title='对局成就'
      description='获取对局评分的方式'
      results={{
        noun: '对局成就',
        count: achievementCardNodes.length,
        hasData:
          Object.keys(achievementsSnapshot.cat).length +
            Object.keys(achievementsSnapshot.mouse).length >
          0,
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
        items={achievementCardNodes}
        minItemWidth={120}
        mobileMinItemWidth={100}
        estimatedRowHeight={100}
        mobileEstimatedRowHeight={96}
      />
    </CatalogPageShell>
  );
}
