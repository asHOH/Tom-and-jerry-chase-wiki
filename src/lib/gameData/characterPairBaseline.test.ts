import { buildCharacterGameData } from '@/lib/dataManager';
import { characterRelationTraitGroups } from '@/data/characterRelationData';
import type { CharacterRelationTrait } from '@/data/types';
import { createCatCharactersWithImages } from '@/features/characters/data/catCharacters';
import { createMouseCharactersWithImages } from '@/features/characters/data/mouseCharacters';
import {
  applyExplicitCharacterPairs,
  getCharacterRelationPairLocation,
  getInverseCharacterRelationKind,
} from '@/features/characters/utils/characterRelationPairs';
import { getCharacterRelation } from '@/features/characters/utils/relationReadModel';

import { StaleGameDataEditError, validateActionFreshness } from './actionFreshness';
import { createActionPatchTargetRegistry } from './actionPatchTargets';
import { verifyCompactionActionPatch } from './compactionPatchVerification';
import { createApprovedActionSnapshot } from './published/approvedActionSnapshot';
import { getCanonicalGameData } from './published/canonicalSources';
import { selectPublishedGameData } from './published/selectPublishedDomain';

jest.mock('server-only', () => ({}), { virtual: true });

const reverseTrait: CharacterRelationTrait = {
  explicitPair: { legacyPairedTags: ['机制'] },
  description: 'shared',
  relation: {
    kind: 'counters',
    subject: { name: 'Mouse', type: 'character' },
    target: { name: 'Cat', type: 'character' },
    tags: ['机制', '高伤'],
    isMinor: true,
  },
};

it('keeps concrete pairs in shared traits and only suppression records in character files', () => {
  const raw = { ...createCatCharactersWithImages(), ...createMouseCharactersWithImages() };
  const traits = [
    ...characterRelationTraitGroups.characterCounters,
    ...characterRelationTraitGroups.characterCollaborators,
  ];
  const baseline = buildCharacterGameData();
  const paths = new Set<string>();
  for (const { relation, explicitPair } of traits) {
    const { ownerId, otherId, path } = getCharacterRelationPairLocation(
      relation.subject.name,
      relation.target.name
    );
    paths.add(path);
    const pairs = baseline[ownerId]?.characterRelationOverrides ?? {};
    expect(Object.hasOwn(pairs, otherId)).toBe(!!explicitPair);
  }
  for (const [id, character] of Object.entries(raw)) {
    for (const [other, value] of Object.entries(character.characterRelationOverrides ?? {})) {
      const pair = getCharacterRelationPairLocation(id, other);
      expect(pair.ownerId).toBe(id);
      expect(value).toBeNull();
      expect(paths.has(pair.path)).toBe(false);
    }
  }
});

it('reconstructs only marked pairs and keeps inferred tags out of an explicit pair', () => {
  const source = buildCharacterGameData();
  const characters = {
    Cat: { ...source['汤姆']!, id: 'Cat', counterTags: ['怕拉扯'] },
    Mouse: { ...source['杰瑞']!, id: 'Mouse', counterTags: ['拉扯'] },
  };
  applyExplicitCharacterPairs(characters, [
    { description: 'legacy', relation: reverseTrait.relation },
  ]);
  expect(characters.Cat.characterRelationOverrides?.Mouse).toBeUndefined();
  applyExplicitCharacterPairs(characters, [reverseTrait]);
  const metadata = {
    description: 'shared',
    isMinor: true,
    tags: [{ counters: '机制', counteredBy: '怕机制' }, '高伤'],
  };
  expect(characters.Cat.characterRelationOverrides?.Mouse).toEqual({
    kind: 'counteredBy',
    ...metadata,
  });
  expect(characters.Mouse.characterRelationOverrides?.Cat).toBeUndefined();
  expect(getCharacterRelation(characters, 'Cat').counteredBy).toContainEqual({
    id: 'Mouse',
    ...metadata,
  });
  expect(getCharacterRelation(characters, 'Mouse').counters).toContainEqual({
    id: 'Cat',
    ...metadata,
  });
  expect(() => applyExplicitCharacterPairs(characters, [reverseTrait])).toThrow(
    'Duplicate character pair'
  );
  expect(() =>
    applyExplicitCharacterPairs(
      { Cat: { characterRelationOverrides: { Mouse: null } }, Mouse: {} },
      [reverseTrait]
    )
  ).toThrow('Duplicate character pair');
  expect(() =>
    applyExplicitCharacterPairs(characters, [
      { ...reverseTrait, explicitPair: { legacyPairedTags: ['未知'] } },
    ])
  ).toThrow('Invalid explicit character pair');
});

it('rejects non-pair kinds and endpoints at compile time and when loading untyped traits', () => {
  const { relation } = reverseTrait;
  const card = { type: 'knowledgeCard', name: 'Mouse' } as const;
  const skill = { type: 'specialSkill', name: 'Cat' } as const;
  const invalid: CharacterRelationTrait[] = [
    // @ts-expect-error Two characters cannot make a map relation an explicit pair.
    { ...reverseTrait, explicitPair: true, relation: { ...relation, kind: 'advantageMaps' } },
    // @ts-expect-error The subject must be a character.
    { ...reverseTrait, relation: { ...relation, subject: card } },
    // @ts-expect-error The target must be a character.
    { ...reverseTrait, relation: { ...relation, target: skill } },
  ];
  for (const trait of invalid) {
    expect(() => applyExplicitCharacterPairs({ Cat: {}, Mouse: {} }, [trait])).toThrow(
      'Invalid explicit character pair'
    );
  }
});

it('retains the submitted owner value for reverse verification, later drafts and public replay', () => {
  // Exercise a real baseline and verifier without pinning any contributor's prose or tags.
  const { description, relation } = characterRelationTraitGroups.characterCounters.find(
    (trait) => trait.explicitPair === true && trait.relation.kind === 'counters'
  )!;
  const { subject, target, tags, isMinor } = relation;
  const { path, ownerId, otherId } = getCharacterRelationPairLocation(subject.name, target.name);
  const saved = {
    kind: ownerId === subject.name ? relation.kind : getInverseCharacterRelationKind(relation.kind),
    ...(tags && { tags }),
    isMinor: isMinor ?? false,
    description,
  };
  const row = {
    id: 'folded',
    entity_type: 'characters',
    status: 'approved',
    is_public: true,
    created_at: '2026-12-09T00:00:00Z',
    entry: { op: 'set', path, newValue: saved },
  };
  const targets = createActionPatchTargetRegistry();
  expect(verifyCompactionActionPatch([row], [], targets).verifiedRowIds).toEqual(['folded']);
  const mismatch = {
    ...row,
    entry: { ...row.entry, newValue: { ...saved, isMinor: !saved.isMinor } },
  };
  expect(verifyCompactionActionPatch([mismatch], [], targets).failures).toMatchObject([
    { path, code: 'projection_mismatch' },
  ]);

  const next = { op: 'set' as const, path, oldValue: saved, newValue: null };
  const draft = { rowId: 'next', entityType: 'characters', actions: [next] };
  validateActionFreshness([], [draft]);
  expect(() =>
    validateActionFreshness([], [{ ...draft, actions: [{ ...next, oldValue: undefined }] }])
  ).toThrow(StaleGameDataEditError);
  const canonical = getCanonicalGameData('characters');
  const snapshot = createApprovedActionSnapshot([
    {
      entityType: 'characters',
      decodedRow: { rowId: 'next', rawEntry: next, actions: [next] },
    },
  ]);
  const published = selectPublishedGameData('characters', canonical, snapshot);
  for (const [from, to, kind] of [
    [subject.name, target.name, 'counters'],
    [target.name, subject.name, 'counteredBy'],
  ] as const) {
    expect(getCharacterRelation(canonical, from)[kind].map((r) => r.id)).toContain(to);
    expect(getCharacterRelation(published, from)[kind].map((r) => r.id)).not.toContain(to);
  }
  expect(canonical[ownerId]?.characterRelationOverrides?.[otherId]).toEqual(saved);
});
