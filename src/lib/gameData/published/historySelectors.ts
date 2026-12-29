import 'server-only';

import type { PublishableEntityType } from '@/lib/gameData/publishableEntityTypes';
import { getBuildGameDataArtifactPath } from '@/lib/supabase/buildSourceGuard';
import {
  selectHistoryEntries,
  type PublishedRelatedEntityHistory,
  type WikiHistoryEntry,
} from '@/lib/wikiHistoryEntries';
import {
  mergeWikiHistoryData,
  publicActionsToWikiHistory,
  type WikiHistoryConversionOptions,
} from '@/lib/wikiHistoryFromActions';
import type { FactionId, SingleItem, SingleItemTypeName, WikiYearData } from '@/data/types';
import { wikiHistoryData } from '@/data/wikiHistory';

import { fetchPublicGameDataActionHistory } from '../publicActions';
import type { PublicActionRow } from '../publicActionsTypes';
import type { ApprovedActionSnapshot } from './approvedActionSnapshot';
import { PRODUCTION_BUILD_IDENTITY } from './buildIdentity';
import { getApprovedActionSnapshot } from './getApprovedActionSnapshot';
import { createPublishedDomainRevision, type PublishedRevision } from './revision';

const ENTITY_TYPE_TO_SINGLE_ITEM_TYPE = {
  characters: 'character',
  cards: 'knowledgeCard',
  specialSkills: 'specialSkill',
  items: 'item',
  entities: 'entity',
  buffs: 'buff',
  maps: 'map',
  fixtures: 'fixture',
  modes: 'mode',
  achievements: 'achievement',
} satisfies Partial<Record<PublishableEntityType, SingleItemTypeName>>;

export type PublishedEntityHistoryEntityType = keyof typeof ENTITY_TYPE_TO_SINGLE_ITEM_TYPE;

export function hasPublishedEntityHistory(
  entityType: PublishableEntityType
): entityType is PublishedEntityHistoryEntityType {
  return entityType in ENTITY_TYPE_TO_SINGLE_ITEM_TYPE;
}

export type PublishedEntityHistoryScope = {
  entityType: PublishedEntityHistoryEntityType;
  entityId: string;
  factionId?: FactionId;
};

export type PublishedEntityHistoryReadModel = {
  revision: PublishedRevision;
  unavailable: boolean;
  history: WikiHistoryEntry[];
  relatedHistory: PublishedRelatedEntityHistory[];
};

type PublishedEntityHistoryOptions = WikiHistoryConversionOptions & {
  relatedItems?: readonly SingleItem[];
};

function snapshotToPublicActionRows(snapshot: ApprovedActionSnapshot): PublicActionRow[] {
  return snapshot.rows.map((row) => ({
    id: row.rowId,
    entity_type: row.entityType,
    entry: row.rawEntry,
    created_at: row.createdAt,
    status: row.status,
    message: row.message,
    reviewed_at: row.reviewedAt,
    created_by: row.createdBy,
  }));
}

function mergeActionHistoryRows(
  snapshot: ApprovedActionSnapshot,
  historyRows: readonly PublicActionRow[]
): PublicActionRow[] {
  const rowsById = new Map<string, PublicActionRow>();

  for (const row of snapshotToPublicActionRows(snapshot)) rowsById.set(row.id, row);
  for (const row of historyRows) rowsById.set(row.id, row);

  return [...rowsById.values()].sort(
    (left, right) =>
      left.created_at.localeCompare(right.created_at) || left.id.localeCompare(right.id)
  );
}

function snapshotToWikiHistory(
  snapshot: ApprovedActionSnapshot,
  historyRows: readonly PublicActionRow[],
  options: WikiHistoryConversionOptions
): WikiYearData[] {
  return publicActionsToWikiHistory(mergeActionHistoryRows(snapshot, historyRows), options);
}

export function selectPublishedWikiHistory(
  snapshot: ApprovedActionSnapshot,
  historyRows: readonly PublicActionRow[] = [],
  options: WikiHistoryConversionOptions = {}
): WikiYearData[] {
  return mergeWikiHistoryData(
    wikiHistoryData,
    snapshotToWikiHistory(snapshot, historyRows, options)
  );
}

export async function getPublishedEntityHistoryReadModel(
  scope: PublishedEntityHistoryScope,
  snapshot?: ApprovedActionSnapshot,
  historyRows?: readonly PublicActionRow[],
  options: PublishedEntityHistoryOptions = {}
): Promise<PublishedEntityHistoryReadModel> {
  const acquiredSnapshot = snapshot ?? (await getApprovedActionSnapshot(scope.entityType));
  let acquiredHistoryRows = historyRows;
  let unavailable = false;
  if (acquiredHistoryRows === undefined) {
    try {
      acquiredHistoryRows = await fetchPublicGameDataActionHistory(scope.entityType);
    } catch (error) {
      // A configured build artifact must be valid; only optional runtime history can degrade.
      if (getBuildGameDataArtifactPath()) throw error;
      console.error('Error fetching published entity history:', error);
      acquiredHistoryRows = [];
      unavailable = true;
    }
  }
  const wikiHistory = selectPublishedWikiHistory(acquiredSnapshot, acquiredHistoryRows, options);
  return {
    revision: createPublishedDomainRevision(
      PRODUCTION_BUILD_IDENTITY,
      scope.entityType,
      acquiredSnapshot
    ),
    unavailable,
    history: selectHistoryEntries(wikiHistory, {
      type: ENTITY_TYPE_TO_SINGLE_ITEM_TYPE[scope.entityType],
      name: scope.entityId,
      ...(scope.factionId !== undefined ? { factionId: scope.factionId } : {}),
    }),
    relatedHistory: (options.relatedItems ?? []).map((item) => ({
      item,
      history: selectHistoryEntries(wikiHistory, item),
    })),
  };
}
