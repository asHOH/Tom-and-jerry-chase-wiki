import type {
  CharacterDefinition,
  CharacterPairRelationKind,
  CharacterRelationTrait,
  TraitRelationKind,
} from '@/data/types';

export const CHARACTER_RELATION_PAIR_FIELD = 'characterRelationOverrides';

export const CHARACTER_PAIR_RELATION_KINDS = [
  'counters',
  'counteredBy',
  'counterEachOther',
  'collaborators',
] as const satisfies readonly CharacterPairRelationKind[];

export const isCharacterPairRelationKind = (
  kind: TraitRelationKind
): kind is CharacterPairRelationKind =>
  CHARACTER_PAIR_RELATION_KINDS.some((candidate) => candidate === kind);

export function getInverseCharacterRelationKind(
  kind: CharacterPairRelationKind
): CharacterPairRelationKind;
export function getInverseCharacterRelationKind(
  kind: TraitRelationKind
): CharacterPairRelationKind | null;
export function getInverseCharacterRelationKind(
  kind: TraitRelationKind
): CharacterPairRelationKind | null {
  if (kind === 'counters') return 'counteredBy';
  if (kind === 'counteredBy') return 'counters';
  if (kind === 'counterEachOther' || kind === 'collaborators') return kind;
  return null;
}

export function getCharacterRelationPairLocation(sourceId: string, targetId: string) {
  const [ownerId, otherId] = sourceId < targetId ? [sourceId, targetId] : [targetId, sourceId];
  return {
    ownerId: ownerId!,
    otherId: otherId!,
    path: `${ownerId}.${CHARACTER_RELATION_PAIR_FIELD}.${otherId}`,
  };
}

/** Preserve the exact action/draft path after its only authored copy moves to a shared trait. */
export function applyExplicitCharacterPairs(
  characters: Record<string, Pick<CharacterDefinition, 'characterRelationOverrides'>>,
  traits: readonly CharacterRelationTrait[]
) {
  for (const { explicitPair, description, relation } of traits) {
    if (!explicitPair) continue;
    const { subject, target, kind, tags, isMinor } = relation;
    const legacyTags = explicitPair === true ? [] : explicitPair.legacyPairedTags;
    const { ownerId, otherId, path } = getCharacterRelationPairLocation(subject.name, target.name);
    if (
      !isCharacterPairRelationKind(kind) ||
      subject.type !== 'character' ||
      target.type !== 'character' ||
      ownerId === otherId ||
      !Object.hasOwn(characters, ownerId) ||
      !Object.hasOwn(characters, otherId) ||
      relation.description !== undefined ||
      legacyTags.some((tag) => !tags?.includes(tag))
    ) {
      throw new Error(`Invalid explicit character pair: ${path}`);
    }

    const pairs = (characters[ownerId]!.characterRelationOverrides ??= {});
    if (Object.hasOwn(pairs, otherId)) throw new Error(`Duplicate character pair: ${path}`);
    pairs[otherId] = {
      kind: ownerId === subject.name ? kind : getInverseCharacterRelationKind(kind),
      description,
      isMinor: isMinor ?? false,
      ...(tags && {
        tags: tags.map((tag) =>
          typeof tag === 'string' && legacyTags.includes(tag)
            ? { counters: tag, counteredBy: `怕${tag}` }
            : tag
        ),
      }),
    };
  }
}

export function parseCharacterRelationPairPath(path: string) {
  const [ownerId, field, otherId, ...rest] = path.split('.');
  if (!ownerId || field !== CHARACTER_RELATION_PAIR_FIELD || !otherId) return null;
  return { ownerId, otherId, rest };
}
