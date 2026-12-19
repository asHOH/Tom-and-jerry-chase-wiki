import {
  PUBLISHABLE_ENTITY_TYPES,
  type PublishableEntityType,
} from '@/lib/gameData/publishableEntityTypes';

import { createApprovedActionSnapshotFromRows } from './approvedActionSnapshot';
import { createPublishedDomainCacheKey } from './cachePolicy';
import { getCanonicalGameData } from './canonicalSources';
import { getApprovedActionSnapshot } from './getApprovedActionSnapshot';
import {
  composePublishedGameDataSnapshot,
  getPublishedDomainReadModel,
  getPublishedDomainsReadModel,
  type PublishedDomainReader,
} from './publishedSnapshot';
import {
  createPublishedDomainRevision,
  createPublishedRevision,
  type PublishedRevision,
} from './revision';
import { selectPublishedGameData } from './selectPublishedDomain';
import type { PublishedGameDataByType } from './types';

jest.mock('server-only', () => ({}), { virtual: true });
jest.mock('./revision', () => {
  const actual = jest.requireActual('./revision');
  return {
    ...actual,
    createPublishedDomainRevision: jest.fn(actual.createPublishedDomainRevision),
  };
});
// Simulate one render with argument-identity memoization.
jest.mock('react', () => ({
  ...jest.requireActual('react'),
  cache: (fn: (...args: unknown[]) => unknown) => {
    const entries: { args: unknown[]; value: unknown }[] = [];
    return (...args: unknown[]) => {
      const hit = entries.find(
        (entry) =>
          entry.args.length === args.length && args.every((arg, i) => Object.is(entry.args[i], arg))
      );
      if (hit) return hit.value;
      const value = fn(...args);
      entries.push({ args, value });
      return value;
    };
  },
}));
jest.mock('next/cache', () => ({
  unstable_cache: (callback: unknown) => callback,
}));
jest.mock('./buildIdentity', () => ({
  PRODUCTION_BUILD_IDENTITY: 'test-build',
}));
jest.mock('./getApprovedActionSnapshot', () => ({
  getApprovedActionSnapshot: jest.fn(),
}));

function createMapBackedReader(
  cache: Map<string, unknown>,
  projection: string,
  misses: string[]
): PublishedDomainReader {
  return async <EntityType extends PublishableEntityType>(
    entityType: EntityType,
    _snapshot: ReturnType<typeof createApprovedActionSnapshotFromRows>,
    buildIdentity: string,
    revision: PublishedRevision
  ): Promise<PublishedGameDataByType[EntityType]> => {
    const key = createPublishedDomainCacheKey(buildIdentity, revision, entityType).join('\u0000');
    const hit = cache.get(key);
    if (hit) return hit as PublishedGameDataByType[EntityType];

    misses.push(key);
    const value = { projection, entityType } as unknown as PublishedGameDataByType[EntityType];
    cache.set(key, value);
    return value;
  };
}

describe('getPublishedDomainsReadModel', () => {
  it('shares a domain across an entity read and the catalog without recomputing revisions', async () => {
    const snapshot = createApprovedActionSnapshotFromRows([]);
    const [entity, catalog] = await Promise.all([
      getPublishedDomainReadModel('items', snapshot),
      composePublishedGameDataSnapshot(snapshot),
    ]);
    expect(entity.data).toBe(catalog.data.items);
    expect(entity.revision).toBe(catalog.domainRevisions.items);
    expect(createPublishedDomainRevision).toHaveBeenCalledTimes(PUBLISHABLE_ENTITY_TYPES.length);
    await getPublishedDomainReadModel('items', createApprovedActionSnapshotFromRows([]));
    expect(createPublishedDomainRevision).toHaveBeenCalledTimes(
      PUBLISHABLE_ENTITY_TYPES.length + 1
    );
  });

  it('returns requested data and revisions from one scoped approved snapshot', async () => {
    const snapshot = createApprovedActionSnapshotFromRows([
      {
        id: 'item-edit',
        entity_type: 'items',
        entry: { op: 'set', path: '火箭.description', newValue: '同一快照中的火箭' },
        created_at: '2026-10-04T00:00:00Z',
        status: 'approved',
        created_by: null,
        message: null,
        reviewed_at: null,
      },
      {
        id: 'map-edit',
        entity_type: 'maps',
        entry: {
          op: 'set',
          path: `${Object.keys(getCanonicalGameData('maps'))[0]!}.description`,
          newValue: '同一快照中的地图',
        },
        created_at: '2026-10-04T00:00:01Z',
        status: 'approved',
        created_by: null,
        message: null,
        reviewed_at: null,
      },
    ]);
    jest.mocked(getApprovedActionSnapshot).mockResolvedValueOnce(snapshot);

    const result = await getPublishedDomainsReadModel(['items', 'maps']);

    expect(getApprovedActionSnapshot).toHaveBeenCalledTimes(1);
    expect(getApprovedActionSnapshot).toHaveBeenCalledWith('items', 'maps');
    expect(Object.keys(result.data)).toEqual(['items', 'maps']);
    expect(Object.keys(result.revisions)).toEqual(['items', 'maps']);
    expect(result.data.items['火箭']?.description).toBe('同一快照中的火箭');
    expect(Object.values(result.data.maps)[0]?.description).toBe('同一快照中的地图');
    for (const entityType of ['items', 'maps'] as const) {
      expect(result.revisions[entityType]).toBe(
        createPublishedDomainRevision('test-build', entityType, snapshot)
      );
    }
  });
});

describe('composePublishedGameDataSnapshot', () => {
  it('composes every publishable domain from the same checked-replay snapshot', async () => {
    const canonicalBefore = Object.fromEntries(
      PUBLISHABLE_ENTITY_TYPES.map((entityType) => [
        entityType,
        structuredClone(getCanonicalGameData(entityType)),
      ])
    );
    const rows = PUBLISHABLE_ENTITY_TYPES.map((entityType, index) => {
      const canonical = getCanonicalGameData(entityType);
      const rootPrefix =
        entityType === 'specialSkills' || entityType === 'achievements'
          ? `cat.${Object.keys(canonical.cat)[0]!}`
          : Object.keys(canonical)[0]!;
      return {
        id: `complete-row-${index}`,
        entity_type: entityType,
        entry: {
          op: 'set',
          path: `${rootPrefix}.__phase1_complete_marker__`,
          newValue: entityType,
        },
        created_at: `2026-07-24T00:00:${String(index).padStart(2, '0')}.000Z`,
        status: 'approved',
        created_by: null,
        message: null,
        reviewed_at: null,
      };
    });
    const actionSnapshot = createApprovedActionSnapshotFromRows(rows);
    const readDomain: PublishedDomainReader = async (entityType, snapshot) =>
      selectPublishedGameData(entityType, getCanonicalGameData(entityType), snapshot);

    const result = await composePublishedGameDataSnapshot(actionSnapshot, {
      buildIdentity: 'complete-build',
      readDomain,
    });

    for (const entityType of PUBLISHABLE_ENTITY_TYPES) {
      expect(result.data[entityType]).toEqual(
        selectPublishedGameData(entityType, getCanonicalGameData(entityType), actionSnapshot)
      );
      expect(getCanonicalGameData(entityType)).toEqual(canonicalBefore[entityType]);
    }
  });

  it('carries one exact global revision across the complete revision-consistent view', async () => {
    const actionSnapshot = createApprovedActionSnapshotFromRows([]);
    const readDomain = createMapBackedReader(new Map(), 'v1', []);

    const result = await composePublishedGameDataSnapshot(actionSnapshot, {
      buildIdentity: 'build-a',
      readDomain,
    });

    expect(result.revision).toBe(createPublishedRevision('build-a', actionSnapshot.actionRevision));
    expect(result.actionRevision).toBe(actionSnapshot.actionRevision);
    expect(result.buildIdentity).toBe('build-a');
    for (const entityType of PUBLISHABLE_ENTITY_TYPES) {
      expect(result.domainRevisions[entityType]).toBe(
        createPublishedDomainRevision('build-a', entityType, actionSnapshot)
      );
    }
    expect(Object.keys(result.data)).toEqual([
      'characters',
      'cards',
      'entities',
      'buffs',
      'items',
      'fixtures',
      'maps',
      'modes',
      'specialSkills',
      'achievements',
      'traits',
    ]);
  });

  it('keeps unrelated domain output and cache entries stable when an item edit is published or revoked', async () => {
    const before = createApprovedActionSnapshotFromRows([]);
    const after = createApprovedActionSnapshotFromRows([
      {
        id: 'item-only-edit',
        entity_type: 'items',
        entry: { op: 'set', path: '火箭.description', newValue: '已修改的火箭' },
        created_at: '2026-10-04T00:00:00Z',
        status: 'approved',
        created_by: null,
        message: null,
        reviewed_at: null,
      },
    ]);
    const traitsBefore = await getPublishedDomainReadModel('traits', before);
    const traitsAfter = await getPublishedDomainReadModel('traits', after);
    expect(JSON.stringify(traitsAfter)).toBe(JSON.stringify(traitsBefore));
    const itemsBefore = await getPublishedDomainReadModel('items', before);
    const itemsAfter = await getPublishedDomainReadModel('items', after);
    expect(itemsAfter.revision).not.toBe(itemsBefore.revision);
    expect(itemsAfter.data['火箭']?.description).toBe('已修改的火箭');
    expect(await getPublishedDomainReadModel('items', before)).toEqual(itemsBefore);

    const misses: string[] = [];
    const readDomain = createMapBackedReader(new Map(), 'same-build', misses);
    const first = await composePublishedGameDataSnapshot(before, { readDomain });
    const second = await composePublishedGameDataSnapshot(after, { readDomain });
    expect(second.revision).not.toBe(first.revision);
    expect(misses).toHaveLength(PUBLISHABLE_ENTITY_TYPES.length + 1);
    expect(second.domainRevisions.traits).toBe(first.domainRevisions.traits);
    expect(second.domainRevisions.items).not.toBe(first.domainRevisions.items);
  });

  it('misses persistent domains when canonical data changes under a new build identity', async () => {
    const actionSnapshot = createApprovedActionSnapshotFromRows([]);
    const cache = new Map<string, unknown>();
    const misses: string[] = [];
    const first = await composePublishedGameDataSnapshot(actionSnapshot, {
      buildIdentity: 'build-canonical-v1',
      readDomain: createMapBackedReader(cache, 'canonical-v1', misses),
    });
    const second = await composePublishedGameDataSnapshot(actionSnapshot, {
      buildIdentity: 'build-canonical-v2',
      readDomain: createMapBackedReader(cache, 'canonical-v2', misses),
    });

    expect((first.data.items as unknown as { projection: string }).projection).toBe('canonical-v1');
    expect((second.data.items as unknown as { projection: string }).projection).toBe(
      'canonical-v2'
    );
    expect(misses).toHaveLength(PUBLISHABLE_ENTITY_TYPES.length * 2);
  });

  it('misses persistent domains when selector code changes under a new build identity', async () => {
    const actionSnapshot = createApprovedActionSnapshotFromRows([]);
    const cache = new Map<string, unknown>();
    const misses: string[] = [];
    await composePublishedGameDataSnapshot(actionSnapshot, {
      buildIdentity: 'build-selector-v1',
      readDomain: createMapBackedReader(cache, 'selector-v1', misses),
    });
    const changed = await composePublishedGameDataSnapshot(actionSnapshot, {
      buildIdentity: 'build-selector-v2',
      readDomain: createMapBackedReader(cache, 'selector-v2', misses),
    });

    expect((changed.data.characters as unknown as { projection: string }).projection).toBe(
      'selector-v2'
    );
    expect(misses).toHaveLength(PUBLISHABLE_ENTITY_TYPES.length * 2);
  });
});
