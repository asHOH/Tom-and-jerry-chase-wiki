import isEqual from 'lodash-es/isEqual';
import { getUntracked } from 'proxy-compare';
import type { INTERNAL_Op } from 'valtio';

export { squashActions } from './actionSquash';

type DiffOp = 'set' | 'add' | 'delete';

export interface Action {
  op: DiffOp;
  /** Dot-notation path relative to the subscribed root object */
  path: string;
  oldValue: unknown;
  newValue: unknown;
}

export type ActionHistoryEntry = Action | Action[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isArrayIndex(value: string): boolean {
  return /^[0-9]+$/.test(value);
}

type ValtioPath = Array<string | symbol>;

function toPathString(path: ValtioPath): string | null {
  // Symbols are not representable in our persisted dot-path format.
  if (path.some((p) => typeof p === 'symbol')) return null;
  return (path as string[]).join('.');
}

function untrackIfPossible(value: unknown): unknown {
  if (value !== null && typeof value === 'object') {
    return getUntracked(value) || value;
  }
  return value;
}

function isNoOpAction(action: Action): boolean {
  if (!action.path) return true;
  if (action.op === 'delete') return action.oldValue === undefined;
  if (action.op === 'add') return action.newValue === undefined;
  return isEqual(action.oldValue, action.newValue);
}

function filterActionEntry(entry: ActionHistoryEntry): ActionHistoryEntry | null {
  if (Array.isArray(entry)) {
    const filtered = entry.filter((action) => !isNoOpAction(action));
    if (filtered.length === 0) return null;
    return filtered.length === 1 ? filtered[0]! : filtered;
  }

  return isNoOpAction(entry) ? null : entry;
}

export function normalizeActionHistory(history: ActionHistoryEntry[]): ActionHistoryEntry[] {
  const filtered: ActionHistoryEntry[] = [];
  for (const entry of history) {
    const next = filterActionEntry(entry);
    if (next) filtered.push(next);
  }
  return filtered;
}

/**
 * Convert Valtio internal ops to our stable Action format.
 *
 * - Uses `proxy-compare`'s `getUntracked` to avoid persisting proxy references.
 * - For `set`, records a single action per op (no deep diff).
 */
export function actionsFromValtioOps(ops: INTERNAL_Op[]): Action[] {
  const actions: Action[] = [];

  for (const op of ops) {
    const opName = op[0];
    const pathString = toPathString(op[1] as ValtioPath);
    if (!pathString) continue;

    if (opName === 'set') {
      const nextValue = untrackIfPossible(op[2]);
      const prevValue = untrackIfPossible(op[3]);
      actions.push({ op: 'set', path: pathString, oldValue: prevValue, newValue: nextValue });
      continue;
    }

    // delete
    const prevValue = untrackIfPossible(op[2]);
    actions.push({ op: 'delete', path: pathString, oldValue: prevValue, newValue: undefined });
  }

  return actions.filter((action) => !isNoOpAction(action));
}

function parsePath(path: string): string[] {
  if (!path) return [];
  return path.split('.').filter(Boolean);
}

function ensureContainer(current: unknown, nextKey: string): Record<string, unknown> | unknown[] {
  if (isArray(current)) return current;
  if (isArrayIndex(nextKey)) return [];
  return isRecord(current) ? current : {};
}

function applyAction(target: Record<string, unknown>, action: Action): void {
  if (action.op === 'add' && action.newValue === undefined) return;

  const parts = parsePath(action.path);
  // The proxy root cannot be replaced in place.
  if (parts.length === 0) return;

  let current: unknown = target;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!isRecord(current) && !isArray(current)) return;
    const key = parts[i]!;
    const container = current as Record<string, unknown>;
    // A set creates parents even if its undefined value removes the leaf.
    if (action.op !== 'delete') {
      container[key] = ensureContainer(container[key], parts[i + 1]!);
    }
    // A store may wrap the assigned value in a proxy.
    current = container[key];
  }

  if (!isRecord(current) && !isArray(current)) return;
  const last = parts[parts.length - 1]!;
  if (action.op === 'delete' || action.newValue === undefined) {
    if (isArray(current) && isArrayIndex(last)) {
      const index = Number(last);
      if (Number.isInteger(index)) {
        current.splice(index, 1);
        return;
      }
    }
    delete (current as Record<string, unknown>)[last];
    return;
  }

  if (action.op === 'add' && isArray(current) && isArrayIndex(last)) {
    const index = Number(last);
    if (!Number.isInteger(index)) return;
    current.splice(Math.min(index, current.length), 0, action.newValue);
    return;
  }

  (current as Record<string, unknown>)[last] = action.newValue;
}

export function applyActionEntry(target: Record<string, unknown>, entry: ActionHistoryEntry): void {
  if (Array.isArray(entry)) {
    for (const action of entry) applyAction(target, action);
    return;
  }

  applyAction(target, entry);
}

function invertAction(action: Action): Action {
  if (action.op === 'add') {
    return { ...action, op: 'delete', oldValue: action.newValue, newValue: undefined };
  }
  if (action.op === 'delete') {
    return { ...action, op: 'add', oldValue: undefined, newValue: action.oldValue };
  }
  if (action.oldValue === undefined && action.newValue !== undefined) {
    return { ...action, op: 'delete', oldValue: action.newValue, newValue: undefined };
  }
  return { ...action, oldValue: action.newValue, newValue: action.oldValue };
}

export function invertActionEntry(entry: ActionHistoryEntry): ActionHistoryEntry {
  if (!Array.isArray(entry)) return invertAction(entry);
  // Undo a batch in reverse order
  return entry
    .slice()
    .reverse()
    .map((a) => invertAction(a));
}
