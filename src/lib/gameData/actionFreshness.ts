import 'server-only';

import isEqual from 'lodash-es/isEqual';

import type { CharacterGameData } from '@/lib/dataManager';
import {
  CHARACTER_RELATION_KINDS,
  isUnchangedCharacterRelationInitialization,
} from '@/lib/edit/characterRelationActions';
import {
  CHARACTER_RELATION_PAIR_FIELD,
  parseCharacterRelationPairPath,
} from '@/features/characters/utils/characterRelationPairs';
import { findInvalidModifiedKnowledgeCardGroup } from '@/features/knowledge-cards/utils/groupCostValidation';
import { resolveSpecialSkill } from '@/features/special-skills/resolveSpecialSkill';

import { parseActionPath, resolveArraySegment } from './actionPath';
import type { ApprovedCandidateReplayRow } from './approvedCandidateReplay';
import {
  InvalidGameDataValueError,
  validateCharacterData,
  validateCharacterRelationEditSources,
} from './characterDataValidation';
import { applyCheckedAction, collectTouchedRootKeys } from './checkedActionReplay';
import { isPublishableEntityType } from './publishableEntityTypes';
import { createApprovedActionSnapshot } from './published/approvedActionSnapshot';
import { getCanonicalGameData } from './published/canonicalSources';
import {
  PublishedGameDataReplayError,
  selectPublishedGameData,
} from './published/selectPublishedDomain';
import type { PublishedGameDataByType } from './published/types';
import { validateSceneAnnotationChanges } from './sceneAnnotationValidation';

export class StaleGameDataEditError extends Error {
  constructor(
    readonly detail: {
      entityType: string;
      path: string;
      reason: 'value_changed' | 'array_context_required';
    }
  ) {
    super('stale_edit');
    this.name = 'StaleGameDataEditError';
  }
}

// Check the final values, not oldValue or intermediate container checks.
// An editor can replace a whole skill list as well as a single description.
function checkDescriptionStyles(before: unknown, after: unknown, path: string): void {
  if (before === after) return;
  if (typeof after === 'string') {
    if (after.includes('$$#') || /\$[^$\r\n]+\$[^$#\r\n]+#/.test(after)) {
      throw new InvalidGameDataValueError({ path, reason: 'custom_style' });
    }
    return;
  }
  if (after && typeof after === 'object') {
    for (const [key, value] of Object.entries(after)) {
      const previous =
        before && typeof before === 'object' && Object.hasOwn(before, key)
          ? (before as Record<string, unknown>)[key]
          : undefined;
      checkDescriptionStyles(previous, value, path + '.' + key);
    }
  }
}

/** Check only new edits. Historical public replay deliberately does not enforce oldValue. */
export function validateActionFreshness(
  currentRows: readonly ApprovedCandidateReplayRow[],
  proposedRows: readonly ApprovedCandidateReplayRow[]
): void {
  const snapshot = createApprovedActionSnapshot(
    currentRows.map((row) => ({
      entityType: row.entityType,
      decodedRow: { rowId: row.rowId, rawEntry: null, actions: row.actions },
    }))
  );
  const targets = new Map<string, Record<string, unknown>>();
  const checkedContainers = new Map<string, string[]>();
  let originalCharacters: CharacterGameData | undefined;

  for (const row of proposedRows) {
    if (!isPublishableEntityType(row.entityType)) throw new TypeError('Unknown entity type');
    let target = targets.get(row.entityType);
    if (!target) {
      // Compare the JSON values delivered to the editor, including omitted undefined properties.
      // The detached copy also lets actions in one request see earlier proposed edits safely.
      target = JSON.parse(
        JSON.stringify(
          selectPublishedGameData(row.entityType, getCanonicalGameData(row.entityType), snapshot)
        )
      ) as Record<string, unknown>;
      targets.set(row.entityType, target);
      checkedContainers.set(row.entityType, []);
      if (row.entityType === 'characters') {
        originalCharacters = structuredClone(target) as CharacterGameData;
      }
    }

    const roots = collectTouchedRootKeys(row.actions);
    if (!roots.success) {
      throw new PublishedGameDataReplayError({
        ...roots.error,
        rowId: row.rowId,
        stage: 'parse',
        actionIndex: roots.actionIndex,
      });
    }
    if (row.entityType === 'characters') {
      const canonical = getCanonicalGameData('characters');
      for (const root of roots.value) {
        if (!Object.hasOwn(canonical, root)) {
          throw new InvalidGameDataValueError({ path: root, reason: 'new_character' });
        }
      }
    }
    const before = roots.value.map((root) => structuredClone(target[root]));

    for (const [actionIndex, action] of row.actions.entries()) {
      const fail = (
        reason: StaleGameDataEditError['detail']['reason'] = 'value_changed'
      ): never => {
        throw new StaleGameDataEditError({ entityType: row.entityType, path: action.path, reason });
      };
      const parsed = parseActionPath(action.path);
      if (!parsed.success) {
        throw new PublishedGameDataReplayError({
          ...parsed.error,
          rowId: row.rowId,
          actionIndex,
          stage: 'parse',
          operation: action.op,
          path: action.path,
        });
      }
      let parent: Record<string, unknown> | unknown[] = target;
      const { segments } = parsed.value;
      for (const [index, segment] of segments.entries()) {
        const last = index === segments.length - 1;
        if (Array.isArray(parent)) {
          const parentPath = segments.slice(0, index).join('.');
          if (
            !checkedContainers
              .get(row.entityType)!
              .some((path) => parentPath === path || parentPath.startsWith(`${path}.`))
          )
            fail('array_context_required');
          const key = resolveArraySegment(segment, index);
          if (!key.success) {
            throw new PublishedGameDataReplayError({
              ...key.error,
              rowId: row.rowId,
              actionIndex,
              stage: 'parse',
              operation: action.op,
              path: action.path,
            });
          }
          // Insertions/deletions/length changes need a complete before-array. The editor's
          // existing squashActions normalizes these to a parent set when it can prove one.
          if (
            segment === 'length' ||
            (last && (action.op !== 'set' || action.newValue === undefined)) ||
            (key.value.kind === 'index' && key.value.index >= parent.length)
          ) {
            fail('array_context_required');
          }
        }
        const exists = Object.hasOwn(parent, segment);
        const current: unknown = exists ? (parent as Record<string, unknown>)[segment] : undefined;
        if (last) {
          if (action.op === 'add' ? exists : !isEqual(current, action.oldValue)) fail();
          // An omitted oldValue is evidence of absence, never permission to replace a value.
          if (action.oldValue === undefined && exists) fail();
        } else {
          // The first pair edit creates this optional map; its leaf still checks absence.
          if (
            row.entityType === 'characters' &&
            index === 1 &&
            segment === CHARACTER_RELATION_PAIR_FIELD &&
            !exists &&
            action.op === 'set' &&
            segments.length === 3 &&
            parseCharacterRelationPairPath(action.path)
          ) {
            parent = {};
            continue;
          }
          if (current === null || typeof current !== 'object') fail();
          parent = current as Record<string, unknown> | unknown[];
        }
      }
      const applied = applyCheckedAction(target, action);
      if (!applied.success) {
        throw new PublishedGameDataReplayError({
          ...applied.error,
          rowId: row.rowId,
          actionIndex,
          stage: 'apply',
        });
      }
      if (action.newValue !== null && typeof action.newValue === 'object') {
        checkedContainers.get(row.entityType)!.push(action.path);
      }
    }
    // Keep unchanged container checks inside a meaningful atomic row, but never store
    // rows whose complete effect is empty (including edits that cancel each other).
    const after = roots.value.map((root) => target[root]);
    if (row.entityType === 'characters') {
      const previous = {
        ...target,
        ...Object.fromEntries(roots.value.map((root, index) => [root, before[index]])),
      } as CharacterGameData;
      roots.value.forEach((root, index) => {
        const character = { ...(target[root] as Record<string, unknown>) };
        for (const kind of CHARACTER_RELATION_KINDS) {
          if (
            isUnchangedCharacterRelationInitialization(
              {
                op: 'set',
                path: `${root}.${kind}`,
                oldValue: (before[index] as Record<string, unknown> | undefined)?.[kind],
                newValue: character[kind],
              },
              previous
            )
          )
            delete character[kind];
        }
        after[index] = character;
      });
    }
    roots.value.forEach((root, index) => checkDescriptionStyles(before[index], after[index], root));
    if (isEqual(before, after)) {
      throw new InvalidGameDataValueError({ path: row.actions[0]!.path, reason: 'no_changes' });
    }
  }
  const maps = targets.get('maps');
  if (maps)
    validateSceneAnnotationChanges(
      maps,
      proposedRows
        .filter((row) => row.entityType === 'maps')
        .flatMap((row) => row.actions.map((action) => action.path))
    );
  const characters = targets.get('characters');
  if (characters) {
    const actionPaths = proposedRows
      .filter((row) => row.entityType === 'characters')
      .flatMap((row) => row.actions.map((action) => action.path));
    const cards =
      (targets.get('cards') as PublishedGameDataByType['cards'] | undefined) ??
      selectPublishedGameData('cards', getCanonicalGameData('cards'), snapshot);
    let specialSkills: PublishedGameDataByType['specialSkills'] | undefined;
    validateCharacterData(characters, actionPaths, {
      getKnowledgeCardFactionId: (id) => cards[id]?.factionId,
      getSpecialSkillFactionId: ({ name, factionId }) => {
        specialSkills ??=
          (targets.get('specialSkills') as PublishedGameDataByType['specialSkills'] | undefined) ??
          selectPublishedGameData('specialSkills', getCanonicalGameData('specialSkills'), snapshot);
        return resolveSpecialSkill(specialSkills, name, factionId)?.factionId;
      },
    });
    validateCharacterRelationEditSources(
      originalCharacters!,
      characters as CharacterGameData,
      actionPaths
    );
    const invalidGroup = findInvalidModifiedKnowledgeCardGroup(
      originalCharacters!,
      characters as CharacterGameData,
      actionPaths,
      (cardId) => cards[cardId.slice(cardId.indexOf('-') + 1)]?.cost ?? 0
    );
    if (invalidGroup) {
      throw new InvalidGameDataValueError({ path: invalidGroup, reason: 'knowledge_card_cost' });
    }
  }
}
