import 'server-only';

import { cache } from 'react';
import { unstable_cache } from 'next/cache';

import {
  getPublicGameDataDomainCacheTag,
  PUBLIC_GAME_DATA_ACTIONS_CACHE_REVALIDATE_SECONDS,
} from '@/lib/gameData/publicActionsCache';
import {
  PUBLISHABLE_ENTITY_TYPES,
  type PublishableEntityType,
} from '@/lib/gameData/publishableEntityTypes';

import type { ApprovedActionSnapshot } from './approvedActionSnapshot';
import { PRODUCTION_BUILD_IDENTITY } from './buildIdentity';
import { createPublishedDomainCacheKey } from './cachePolicy';
import { getCanonicalGameData } from './canonicalSources';
import { getApprovedActionSnapshot } from './getApprovedActionSnapshot';
import {
  createPublishedDomainRevision,
  createPublishedRevision,
  type PublishedRevision,
} from './revision';
import { selectPublishedGameData } from './selectPublishedDomain';
import type {
  PublishedDomainReadModel,
  PublishedGameDataByType,
  PublishedGameDataSnapshot,
} from './types';

export type PublishedDomainReader = <EntityType extends PublishableEntityType>(
  entityType: EntityType,
  snapshot: ApprovedActionSnapshot,
  buildIdentity: string,
  revision: PublishedRevision
) => Promise<PublishedGameDataByType[EntityType]>;

async function readPersistentPublishedDomain<EntityType extends PublishableEntityType>(
  entityType: EntityType,
  snapshot: ApprovedActionSnapshot,
  buildIdentity: string,
  revision: PublishedRevision
): Promise<PublishedGameDataByType[EntityType]> {
  const read = unstable_cache(
    async () => selectPublishedGameData(entityType, getCanonicalGameData(entityType), snapshot),
    createPublishedDomainCacheKey(buildIdentity, revision, entityType),
    {
      revalidate: PUBLIC_GAME_DATA_ACTIONS_CACHE_REVALIDATE_SECONDS,
      tags: [getPublicGameDataDomainCacheTag(entityType)],
    }
  );

  return read();
}

const readDomainModel = cache(async function readDomainModel<
  EntityType extends PublishableEntityType,
>(
  entityType: EntityType,
  snapshot: ApprovedActionSnapshot,
  buildIdentity: string,
  readDomain: PublishedDomainReader
): Promise<PublishedDomainReadModel<EntityType>> {
  const revision = createPublishedDomainRevision(buildIdentity, entityType, snapshot);
  const data = await readDomain(entityType, snapshot, buildIdentity, revision);
  return Object.freeze({ entityType, revision, data });
});

export type ComposePublishedSnapshotOptions = {
  buildIdentity?: string;
  readDomain?: PublishedDomainReader;
};

export async function composePublishedGameDataSnapshot(
  snapshot: ApprovedActionSnapshot,
  options: ComposePublishedSnapshotOptions = {}
): Promise<PublishedGameDataSnapshot> {
  const buildIdentity = options.buildIdentity ?? PRODUCTION_BUILD_IDENTITY;
  const readDomain = options.readDomain ?? readPersistentPublishedDomain;
  const data: Partial<Record<PublishableEntityType, unknown>> = {};
  const domainRevisions = {} as Record<PublishableEntityType, `v1:${string}`>;

  await Promise.all(
    PUBLISHABLE_ENTITY_TYPES.map(async (entityType) => {
      const model = await readDomainModel(entityType, snapshot, buildIdentity, readDomain);
      data[entityType] = model.data;
      domainRevisions[entityType] = model.revision;
    })
  );

  return Object.freeze({
    revision: createPublishedRevision(buildIdentity, snapshot.actionRevision),
    actionRevision: snapshot.actionRevision,
    buildIdentity,
    domainRevisions: Object.freeze(domainRevisions),
    data: Object.freeze(data) as PublishedGameDataByType,
  });
}

export async function getPublishedGameDataSnapshot(
  snapshot?: ApprovedActionSnapshot
): Promise<PublishedGameDataSnapshot> {
  const acquiredSnapshot = snapshot ?? (await getApprovedActionSnapshot());
  return composePublishedGameDataSnapshot(acquiredSnapshot);
}

export async function getPublishedDomainReadModel<EntityType extends PublishableEntityType>(
  entityType: EntityType,
  snapshot?: ApprovedActionSnapshot
): Promise<PublishedDomainReadModel<EntityType>> {
  const acquiredSnapshot = snapshot ?? (await getApprovedActionSnapshot(entityType));
  return readDomainModel(
    entityType,
    acquiredSnapshot,
    PRODUCTION_BUILD_IDENTITY,
    readPersistentPublishedDomain
  );
}

export async function getPublishedDomainsReadModel<EntityType extends PublishableEntityType>(
  entityTypes: readonly [EntityType, ...EntityType[]]
): Promise<{
  readonly data: Pick<PublishedGameDataByType, EntityType>;
  readonly revisions: Readonly<Record<EntityType, PublishedRevision>>;
}> {
  const snapshot = await getApprovedActionSnapshot(...entityTypes);
  const domains = await Promise.all(
    entityTypes.map((entityType) => getPublishedDomainReadModel(entityType, snapshot))
  );

  return Object.freeze({
    data: Object.freeze(
      Object.fromEntries(domains.map(({ entityType, data }) => [entityType, data]))
    ) as Pick<PublishedGameDataByType, EntityType>,
    revisions: Object.freeze(
      Object.fromEntries(domains.map(({ entityType, revision }) => [entityType, revision]))
    ) as Readonly<Record<EntityType, PublishedRevision>>,
  });
}
