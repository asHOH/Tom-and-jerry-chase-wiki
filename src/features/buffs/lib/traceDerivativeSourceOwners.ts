import { isReadonlyArray } from '@/lib/isReadonlyArray';
import type { SingleItem } from '@/data/types';

export type EntityOwnerLookup = Readonly<
  Record<string, { owner?: SingleItem | readonly SingleItem[] | undefined } | undefined>
>;

const getSingleItemKey = (singleItem: SingleItem): string =>
  `${singleItem.type}|${singleItem.name}|${singleItem.factionId ?? ''}`;

const getOwners = (
  owner: SingleItem | readonly SingleItem[] | undefined
): readonly SingleItem[] => {
  if (!owner) return [];
  return isReadonlyArray(owner) ? owner : [owner];
};

/**
 * 追溯来源中衍生物的拥有者。
 *
 * 对每个 `type === 'entity'` 的来源，读取其 `owner` 并加入结果；若拥有者本身仍是衍生物，
 * 则继续向上追溯，直到得到非衍生物拥有者或数据缺失为止。结果保留原有来源顺序，拥有者
 * 追加在后，并按「类型 + 名称 + 阵营」去重，同时用已访问集合避免循环引用。
 */
export function traceDerivativeSourceOwners(
  sources: readonly SingleItem[],
  entityOwnerLookup: EntityOwnerLookup
): SingleItem[] {
  const traced: SingleItem[] = [...sources];
  const seen = new Set(sources.map(getSingleItemKey));
  const pendingEntities = sources.filter((source) => source.type === 'entity');

  while (pendingEntities.length > 0) {
    const entityItem = pendingEntities.shift();
    if (!entityItem) continue;

    for (const ownerItem of getOwners(entityOwnerLookup[entityItem.name]?.owner)) {
      const key = getSingleItemKey(ownerItem);
      if (seen.has(key)) continue;

      seen.add(key);
      traced.push(ownerItem);
      if (ownerItem.type === 'entity') pendingEntities.push(ownerItem);
    }
  }

  return traced;
}

/**
 * 收集来源（含其衍生物拥有者链）可达的衍生物拥有者信息。
 *
 * 用于在服务端按需裁剪 published `entities` 数据，避免把整份实体数据下发给客户端。
 */
export function collectReachableEntityOwnerMap(
  sources: readonly SingleItem[],
  entityOwnerLookup: EntityOwnerLookup
): EntityOwnerLookup {
  const reachableOwners: Record<string, { owner: SingleItem | readonly SingleItem[] }> = {};
  const visited = new Set<string>();
  const pendingEntityNames = sources
    .filter((source) => source.type === 'entity')
    .map((source) => source.name);

  while (pendingEntityNames.length > 0) {
    const entityName = pendingEntityNames.shift();
    if (!entityName || visited.has(entityName)) continue;
    visited.add(entityName);

    const owner = entityOwnerLookup[entityName]?.owner;
    if (!owner) continue;

    reachableOwners[entityName] = { owner };
    for (const ownerItem of getOwners(owner)) {
      if (ownerItem.type === 'entity') pendingEntityNames.push(ownerItem.name);
    }
  }

  return reachableOwners;
}
