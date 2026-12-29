'use client';

import { useMemo } from 'react';

import { getAvatarFilterColors, getPositioningTagColors } from '@/lib/design';
import { getOriginalCharacterIds } from '@/lib/editUtils';
import { projectFactionCharacters } from '@/lib/gameData/published/clientProjections';
import { getPositioningTagTooltipContent } from '@/lib/tooltipUtils';
import type { FactionCharactersProps } from '@/lib/types';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { useAppContext } from '@/context/AppContext';
import { useEditMode } from '@/context/EditModeContext';
import {
  getPositioningTagLevel,
  isPositioningTagVisible,
  sortPositioningTagNames,
} from '@/constants/positioningTagSequences';
import { factionData } from '@/data/static';
import type { PositioningTagName } from '@/data/types';
import { useCatalogFilter } from '@/features/shared/catalog/useCatalogFilter';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';
import Tooltip from '@/components/ui/Tooltip';

import CharacterCreate from './CharacterCreate';
import CharacterDisplay from './CharacterDisplay';
import CharacterImport from './CharacterImport';

const AVATAR_OPTIONS = {
  cat: ['汤姆', '其他'],
  mouse: ['杰瑞', '泰菲', '其他'],
} as const;

type GridCharacter = FactionCharactersProps['characters'][string];

function isVisible(tag: GridCharacter['positioningTags'][number]) {
  return isPositioningTagVisible(getPositioningTagLevel(tag));
}

// A tag on either weapon can qualify, but the first occurrence determines its sort level.
function highestSelectedLevel({ positioningTags }: GridCharacter, selected: PositioningTagName[]) {
  return Math.max(
    ...selected.map((name) =>
      getPositioningTagLevel(positioningTags.find((tag) => tag.tagName === name) ?? {})
    )
  );
}

export default function CharacterGrid({ factionId, characters }: FactionCharactersProps) {
  const { isEditMode } = useEditMode();
  const [draftCharacters] = useEditableDomain('characters', characters, (draft) =>
    projectFactionCharacters(draft, factionId)
  );
  const effectiveCharacters = isEditMode ? draftCharacters : characters;
  const faction = factionData[factionId];
  const { isDetailedView } = useAppContext();
  const originalIds = useMemo(
    () => new Set(isEditMode ? getOriginalCharacterIds() : []),
    [isEditMode]
  );

  const tagOptions = useMemo(() => {
    const names = new Set<PositioningTagName>();
    for (const character of Object.values(effectiveCharacters)) {
      for (const tag of character.positioningTags) {
        if (isVisible(tag)) names.add(tag.tagName);
      }
    }
    return sortPositioningTagNames([...names], factionId);
  }, [effectiveCharacters, factionId]);

  const avatarOptions = AVATAR_OPTIONS[factionId];
  const { selected: tags, clear: clearTags, rowProps: tagRow } = useCatalogFilter(tagOptions);
  const {
    selected: avatars,
    clear: clearAvatars,
    rowProps: avatarRow,
  } = useCatalogFilter(avatarOptions);

  const filteredCharacters = useMemo(() => {
    const selectedTags = [...tags];
    const matches = Object.values(effectiveCharacters).filter(({ id, positioningTags }) => {
      if (originalIds.has(id)) return false;
      if (avatars.size) {
        const avatar = avatarOptions.find((name) => id.includes(name)) ?? '其他';
        if (!avatars.has(avatar)) return false;
      }
      return selectedTags.every((name) =>
        positioningTags.some((tag) => tag.tagName === name && isVisible(tag))
      );
    });

    if (!selectedTags.length) return matches;
    return matches
      .map((character) => ({ character, level: highestSelectedLevel(character, selectedTags) }))
      .sort((a, b) => b.level - a.level)
      .map(({ character }) => character);
  }, [effectiveCharacters, originalIds, avatarOptions, avatars, tags]);

  const cardNodes = useMemo(() => {
    const nodes: React.ReactNode[] = [];
    if (isEditMode) {
      nodes.push(
        <CatalogGridItem key='character-import'>
          <CharacterImport />
        </CatalogGridItem>,
        <CatalogGridItem key='character-create'>
          <CharacterCreate />
        </CatalogGridItem>
      );
      for (const id of originalIds) {
        const entry = effectiveCharacters[id];
        if (!entry) continue;
        nodes.push(
          <CatalogGridItem key={`${entry.id}-entry`}>
            <CharacterDisplay {...entry} factionId={factionId} isEntryCard />
          </CatalogGridItem>
        );
      }
    }

    filteredCharacters.forEach((character, index) => {
      nodes.push(
        <CatalogGridItem key={character.id}>
          <CharacterDisplay {...character} factionId={factionId} preload={index < 4} />
        </CatalogGridItem>
      );
    });

    return nodes;
  }, [effectiveCharacters, factionId, filteredCharacters, isEditMode, originalIds]);

  return (
    <CatalogPageShell
      title={faction.name}
      description={faction.description}
      results={{
        noun: isEditMode ? '自定义角色' : '角色',
        count: filteredCharacters.length,
        hasData: Object.keys(effectiveCharacters).some((id) => !originalIds.has(id)),
        onClear: () => {
          clearTags();
          clearAvatars();
        },
      }}
      filters={
        <>
          <FilterRow
            label='定位筛选:'
            {...tagRow}
            renderOption={(tag, button) => (
              <Tooltip
                key={tag}
                content={getPositioningTagTooltipContent(tag, factionId, isDetailedView)}
                className='cursor-pointer border-none'
              >
                {button}
              </Tooltip>
            )}
            getOptionColors={(tag) => getPositioningTagColors(tag, 4, false, factionId)}
          />

          <FilterRow label='形象筛选:' {...avatarRow} getOptionColors={getAvatarFilterColors} />
        </>
      }
    >
      <CatalogGrid
        items={cardNodes}
        minItemWidth={200}
        mobileMinItemWidth={120}
        estimatedRowHeight={340}
        mobileEstimatedRowHeight={240}
      />
    </CatalogPageShell>
  );
}
