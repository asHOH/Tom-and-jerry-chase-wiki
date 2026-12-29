import type { FactionId, SingleItem } from '@/data/types';

// An unspecified faction matches either side unless both factions are required.
export function compareFactionId(
  left: FactionId | undefined,
  right: FactionId | undefined,
  mode: 'default' | 'hard' = 'default'
): boolean {
  if (left === undefined || right === undefined) return mode === 'default';
  return left === right;
}

export function compareSingleItem(left: SingleItem, right: SingleItem): boolean {
  return (
    left.type === right.type &&
    left.name === right.name &&
    compareFactionId(left.factionId, right.factionId)
  );
}
