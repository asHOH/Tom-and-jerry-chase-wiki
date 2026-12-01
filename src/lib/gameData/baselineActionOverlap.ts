import isEqual from 'lodash-es/isEqual';

import { parseActionPath } from './actionPath';
import type { ApprovedActionSnapshot } from './published/approvedActionSnapshot';

type CanonicalSource = (entityType: string) => unknown;

export type BaselineActionOverlap = {
  entityType: string;
  rowId: string;
  actionPath: string;
  sourcePath: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Arrays are atomic: even a legacy indexed action depends on the original order.
function changedPaths(before: unknown, after: unknown, path: string[] = []): string[][] {
  if (isEqual(before, after)) return [];
  if (!isRecord(before) || !isRecord(after)) return [path];

  return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap((key) => {
    const childPath = [...path, key];
    return Object.hasOwn(before, key) !== Object.hasOwn(after, key)
      ? [childPath]
      : changedPaths(before[key], after[key], childPath);
  });
}

/** Compare canonical releases, never individual rows' oldValue (valid chains differ). */
export function findBaselineActionOverlaps(
  before: CanonicalSource,
  after: CanonicalSource,
  snapshot: ApprovedActionSnapshot
): BaselineActionOverlap[] {
  const changes = new Map<string, string[][]>();
  const overlaps: BaselineActionOverlap[] = [];
  for (const row of snapshot.rows) {
    let paths = changes.get(row.entityType);
    if (!paths) {
      paths = changedPaths(before(row.entityType), after(row.entityType));
      changes.set(row.entityType, paths);
    }
    for (const action of row.actions) {
      const parsed = parseActionPath(action.path);
      if (!parsed.success) throw new Error(`invalid_approved_action_path:${row.rowId}`);
      const writePath = parsed.value.segments;
      for (const sourcePath of paths) {
        const sharedLength = Math.min(writePath.length, sourcePath.length);
        if (sourcePath.slice(0, sharedLength).every((part, index) => part === writePath[index])) {
          overlaps.push({
            entityType: row.entityType,
            rowId: row.rowId,
            actionPath: parsed.value.path,
            sourcePath: sourcePath.join('.'),
          });
        }
      }
    }
  }
  return overlaps;
}
