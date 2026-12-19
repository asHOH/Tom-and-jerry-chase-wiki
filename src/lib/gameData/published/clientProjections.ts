import type { DeepReadonly } from '@/types/deep-readonly';
import { getPositioningTagLevel } from '@/constants/positioningTagSequences';
import type { CharacterRelationItem, FactionId } from '@/data/types';
import { getWeaponSkillImageUrl } from '@/features/characters/utils/weapons';

import type { PublishedGameDataByType } from './types';

type PublishedCharacter = PublishedGameDataByType['characters'][string];

type MapModeRelationKind =
  'advantageMaps' | 'advantageModes' | 'disadvantageMaps' | 'disadvantageModes';

type KnowledgeCardCharacterView = Pick<
  PublishedCharacter,
  'id' | 'imageUrl' | 'factionId' | 'knowledgeCardGroups'
>;

type SpecialSkillCharacterView = Pick<
  PublishedCharacter,
  'id' | 'imageUrl' | 'factionId' | 'specialSkills'
>;

export type KnowledgeCardCharacterLookup = Readonly<
  Record<string, Readonly<KnowledgeCardCharacterView>>
>;

export type SpecialSkillCharacterLookup = Readonly<
  Record<string, Readonly<SpecialSkillCharacterView>>
>;

type MapModeRelationCharacterView = Pick<PublishedCharacter, 'id' | 'imageUrl' | 'factionId'> &
  Partial<Record<MapModeRelationKind, readonly DeepReadonly<CharacterRelationItem>[]>>;

export type MapModeRelationCharacterLookup = Readonly<
  Record<string, Readonly<MapModeRelationCharacterView>>
>;

export function projectKnowledgeCardCharacters(
  characters: PublishedGameDataByType['characters']
): KnowledgeCardCharacterLookup {
  return Object.fromEntries(
    Object.entries(characters).map(([characterId, character]) => [
      characterId,
      {
        id: character.id,
        imageUrl: character.imageUrl,
        factionId: character.faction.id,
        knowledgeCardGroups: character.knowledgeCardGroups,
      },
    ])
  );
}

export function projectSpecialSkillCharacters(
  characters: PublishedGameDataByType['characters']
): SpecialSkillCharacterLookup {
  return Object.fromEntries(
    Object.entries(characters).map(([characterId, character]) => [
      characterId,
      {
        id: character.id,
        imageUrl: character.imageUrl,
        factionId: character.faction.id,
        ...(character.specialSkills === undefined
          ? {}
          : { specialSkills: character.specialSkills }),
      },
    ])
  );
}

export function projectMapModeRelationCharacters(
  characters: PublishedGameDataByType['characters']
): MapModeRelationCharacterLookup {
  return Object.fromEntries(
    Object.entries(characters).map(([characterId, character]) => {
      const relationCharacter = character as typeof character &
        Partial<Record<MapModeRelationKind, readonly DeepReadonly<CharacterRelationItem>[]>>;

      return [
        characterId,
        {
          id: character.id,
          imageUrl: character.imageUrl,
          factionId: character.faction.id,
          ...(relationCharacter.advantageMaps === undefined
            ? {}
            : { advantageMaps: relationCharacter.advantageMaps }),
          ...(relationCharacter.advantageModes === undefined
            ? {}
            : { advantageModes: relationCharacter.advantageModes }),
          ...(relationCharacter.disadvantageMaps === undefined
            ? {}
            : { disadvantageMaps: relationCharacter.disadvantageMaps }),
          ...(relationCharacter.disadvantageModes === undefined
            ? {}
            : { disadvantageModes: relationCharacter.disadvantageModes }),
        },
      ];
    })
  );
}

export function projectGridTags(
  characters: PublishedGameDataByType['characters'],
  character: PublishedCharacter
) {
  const { id, factionId } = character;
  const tags = factionId === 'cat' ? character.catPositioningTags : character.mousePositioningTags;
  return (tags ?? []).map((tag) => ({
    tagName: tag.tagName,
    level: getPositioningTagLevel(tag),
    ...(tag.weapon
      ? {
          weapon: tag.weapon,
          weaponImageUrl: getWeaponSkillImageUrl(characters, id, tag.weapon, factionId),
        }
      : {}),
  }));
}

export function projectFactionCharacters(
  characters: PublishedGameDataByType['characters'],
  factionId: FactionId
) {
  return Object.fromEntries(
    Object.entries(characters)
      .filter(([, character]) => character.factionId === factionId)
      .map(
        ([key, character]) =>
          [
            key,
            {
              id: character.id,
              imageUrl: character.imageUrl,
              positioningTags: projectGridTags(characters, character),
            },
          ] as const
      )
  );
}
export type FactionGridCharacters = DeepReadonly<ReturnType<typeof projectFactionCharacters>>;
