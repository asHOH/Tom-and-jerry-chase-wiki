'use client';

import { useMemo } from 'react';

import { getAvatarFilterColors, getPositioningTagColors } from '@/lib/design';
import { getOriginalCharacterIds } from '@/lib/editUtils';
import { useFilterState } from '@/lib/filterUtils';
import { projectFactionCharacters } from '@/lib/gameData/published/clientProjections';
import { getPositioningTagTooltipContent } from '@/lib/tooltipUtils';
import { FactionCharactersProps } from '@/lib/types';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { useAppContext } from '@/context/AppContext';
import { useEditMode } from '@/context/EditModeContext';
import {
  getPositioningTagLevel,
  isPositioningTagVisible,
  sortPositioningTagNames,
} from '@/constants/positioningTagSequences';
import { factionData } from '@/data/static';
import type { FactionId, PositioningTagName } from '@/data/types';
import { CatalogGrid, CatalogGridItem } from '@/components/ui/CatalogGrid';
import CatalogPageShell from '@/components/ui/CatalogPageShell';
import FilterRow from '@/components/ui/FilterRow';
import Tooltip from '@/components/ui/Tooltip';

import CharacterCreate from './CharacterCreate';
import CharacterDisplay from './CharacterDisplay';
import CharacterImport from './CharacterImport';

export default function CharacterGrid({ factionId, characters }: FactionCharactersProps) {
  const { isEditMode } = useEditMode();
  const [draftCharacters] = useEditableDomain('characters', characters, (draft) =>
    projectFactionCharacters(draft, factionId)
  );
  const effectiveCharacters = isEditMode ? draftCharacters : characters;
  const faction = factionData[factionId];
  const { isDetailedView: isDetailed } = useAppContext();
  const originalCharacterIds = useMemo(
    () => (isEditMode ? getOriginalCharacterIds() : []),
    [isEditMode]
  );

  const originalCharacters = useMemo(() => {
    return originalCharacterIds
      .map((id) => effectiveCharacters[id])
      .filter((char): char is NonNullable<typeof char> => Boolean(char));
  }, [effectiveCharacters, originalCharacterIds]);

  const {
    selectedFilters: selectedPositioningTags,
    toggleFilter: togglePositioningTagFilter,
    hasFilter: hasPositioningTagFilter,
  } = useFilterState<PositioningTagName>();

  // Avatar filter
  type AvatarOption = '杰瑞' | '泰菲' | '汤姆' | '其他';
  const {
    selectedFilters: selectedAvatar,
    toggleFilter: toggleAvatar,
    hasFilter: hasAvatar,
  } = useFilterState<AvatarOption>();

  // Avatar options derived by faction to deduplicate UI rendering
  const avatarOptions = useMemo((): AvatarOption[] => {
    return faction.id === 'mouse' ? ['杰瑞', '泰菲', '其他'] : ['汤姆', '其他'];
  }, [faction.id]);

  const uniquePositioningTags = useMemo(() => {
    const tags = new Set<PositioningTagName>();
    Object.values(effectiveCharacters).forEach((character) => {
      character.positioningTags.forEach((tag) => {
        if (isPositioningTagVisible(getPositioningTagLevel(tag))) {
          tags.add(tag.tagName);
        }
      });
    });
    return sortPositioningTagNames(Array.from(tags), faction.id as FactionId);
  }, [effectiveCharacters, faction.id]);

  const filteredCharacters = useMemo(() => {
    let charactersToFilter = Object.values(effectiveCharacters);

    // In edit mode, exclude original characters from the main list
    if (isEditMode) {
      charactersToFilter = charactersToFilter.filter(
        (char) => !originalCharacterIds.includes(char.id)
      );
    }

    // Apply avatar filter
    if (selectedAvatar.size > 0) {
      charactersToFilter = charactersToFilter.filter((c) => {
        const name = c.id; // ids are Chinese display names in this project
        let cls: AvatarOption = '其他';
        if (faction.id === 'mouse') {
          const hasJerry = name.includes('杰瑞');
          const hasTuffy = name.includes('泰菲');
          cls = hasJerry ? '杰瑞' : hasTuffy ? '泰菲' : '其他';
        } else if (faction.id === 'cat') {
          const hasTom = name.includes('汤姆');
          cls = hasTom ? '汤姆' : '其他';
        }
        // If multiple selected, any match passes
        return selectedAvatar.has(cls);
      });
    }

    if (selectedPositioningTags.size === 0) {
      return charactersToFilter;
    }

    // Filter by selected tags
    const filtered = charactersToFilter.filter((character) =>
      Array.from(selectedPositioningTags).every((selectedTag) => {
        const tags = character.positioningTags;
        return tags.some(
          (charTag) =>
            charTag.tagName === selectedTag &&
            isPositioningTagVisible(getPositioningTagLevel(charTag))
        );
      })
    );

    return filtered.sort((a, b) => {
      const getHighestSelectedLevel = (
        char: (typeof effectiveCharacters)[keyof typeof effectiveCharacters]
      ) => {
        const tags = char.positioningTags;
        return Math.max(
          ...Array.from(selectedPositioningTags).map((selectedTag) =>
            getPositioningTagLevel(tags.find((tag) => tag.tagName === selectedTag) ?? {})
          )
        );
      };
      return getHighestSelectedLevel(b) - getHighestSelectedLevel(a);
    });
  }, [
    effectiveCharacters,
    faction.id,
    selectedPositioningTags,
    isEditMode,
    originalCharacterIds,
    selectedAvatar,
  ]);

  const cardNodes = useMemo(() => {
    const nodes: React.ReactNode[] = [];

    if (isEditMode) {
      nodes.push(
        <CatalogGridItem key='character-import'>
          <CharacterImport />
        </CatalogGridItem>
      );

      nodes.push(
        <CatalogGridItem key='character-create'>
          <CharacterCreate />
        </CatalogGridItem>
      );

      originalCharacters.forEach((character) => {
        nodes.push(
          <CatalogGridItem key={`${character.id}-entry`}>
            <CharacterDisplay
              id={character.id}
              name={character.id}
              imageUrl={character.imageUrl}
              positioningTags={character.positioningTags}
              factionId={faction.id}
              isEntryCard
            />
          </CatalogGridItem>
        );
      });
    }

    filteredCharacters.forEach((character, index) => {
      nodes.push(
        <CatalogGridItem key={character.id}>
          <CharacterDisplay
            id={character.id}
            name={character.id}
            imageUrl={character.imageUrl}
            positioningTags={character.positioningTags}
            factionId={faction.id}
            preload={index < 4}
          />
        </CatalogGridItem>
      );
    });

    return nodes;
  }, [filteredCharacters, faction.id, isEditMode, originalCharacters]);

  return (
    <CatalogPageShell
      title={faction.name}
      description={faction.description}
      filters={
        <>
          <FilterRow
            label='定位筛选:'
            options={uniquePositioningTags as readonly PositioningTagName[]}
            isActive={(tag) => hasPositioningTagFilter(tag as PositioningTagName)}
            onToggle={(tag) => togglePositioningTagFilter(tag as PositioningTagName)}
            renderOption={(tag, button) => (
              <Tooltip
                key={String(tag)}
                content={getPositioningTagTooltipContent(
                  tag as PositioningTagName,
                  faction.id as FactionId,
                  isDetailed
                )}
                className='cursor-pointer border-none'
              >
                {button}
              </Tooltip>
            )}
            getOptionColors={(tag) => getPositioningTagColors(tag, 4, false, faction.id)}
          />

          <FilterRow
            label='形象筛选:'
            options={avatarOptions}
            isActive={(opt) => hasAvatar(opt)}
            onToggle={(opt) => toggleAvatar(opt)}
            getOptionColors={getAvatarFilterColors}
          />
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
