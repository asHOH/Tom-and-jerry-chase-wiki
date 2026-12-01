import type { Action } from '@/lib/edit/diffUtils';

import { findBaselineActionOverlaps } from './baselineActionOverlap';
import { applyCheckedAction } from './checkedActionReplay';
import { createApprovedActionSnapshot } from './published/approvedActionSnapshot';

const set = (path: string, oldValue: unknown, newValue: unknown): Action => ({
  op: 'set',
  path,
  oldValue,
  newValue,
});
const snapshot = (...actions: Action[]) =>
  createApprovedActionSnapshot(
    actions.map((action, index) => ({
      entityType: 'characters',
      decodedRow: { rowId: `row-${index}`, rawEntry: null, actions: [action] },
    }))
  );

describe('canonical baseline overlap guard', () => {
  it('blocks the fourth skill deployment even though historical replay succeeds and removes it', () => {
    const skills = [{ name: 'a' }, { name: 'b' }, { name: 'c' }];
    const editedSkills = [{ name: 'edited-a' }, skills[1], skills[2]];
    const before = { Tom: { skills } };
    const after = { Tom: { skills: [...skills, { name: 'd' }] } };
    const action = set('Tom.skills', skills, editedSkills);
    const replay = structuredClone(after);
    expect(applyCheckedAction(replay, action)).toEqual({ success: true });
    expect(replay.Tom.skills).toHaveLength(3);
    expect(
      findBaselineActionOverlaps(
        () => before,
        () => after,
        snapshot(action)
      )
    ).toEqual([
      {
        entityType: 'characters',
        rowId: 'row-0',
        actionPath: 'Tom.skills',
        sourcePath: 'Tom.skills',
      },
    ]);
  });

  it('allows a valid A to B to C chain when canonical data did not change', () => {
    const canonical = { Tom: { name: 'A' } };
    expect(
      findBaselineActionOverlaps(
        () => canonical,
        () => structuredClone(canonical),
        snapshot(set('Tom.name', 'A', 'B'), set('Tom.name', 'B', 'C'))
      )
    ).toEqual([]);
  });

  it('allows changes to unrelated fields, characters, and domains', () => {
    const before = { Tom: { name: 'A', health: 100 }, Tommy: { name: 'X' } };
    const after = { Tom: { name: 'A', health: 110 }, Tommy: { name: 'Y' } };
    const baseline = jest.fn(() => before);
    const candidate = jest.fn(() => after);
    expect(
      findBaselineActionOverlaps(baseline, candidate, snapshot(set('Tom.name', 'A', 'B')))
    ).toEqual([]);
    expect(baseline).toHaveBeenCalledWith('characters');
    expect(baseline).toHaveBeenCalledTimes(1);
    expect(candidate).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['Tom', { Tom: { name: 'A' } }, { Tom: { name: 'B' } }, 'Tom.name'],
    ['Tom.name', { Tom: { name: 'A' } }, {}, 'Tom'],
    ['Tom.name', {}, { Tom: { name: 'A' } }, 'Tom'],
    [
      'Tom.skills.0.name',
      { Tom: { skills: ['a', 'b'] } },
      { Tom: { skills: ['b', 'a'] } },
      'Tom.skills',
    ],
  ])(
    'detects ancestor, descendant, creation, deletion, and array overlap at %s',
    (path, before, after, sourcePath) => {
      expect(
        findBaselineActionOverlaps(
          () => before,
          () => after,
          snapshot(set(path, null, 'edit'))
        )
      ).toEqual([{ entityType: 'characters', rowId: 'row-0', actionPath: path, sourcePath }]);
    }
  );

  it('does not treat a textual path prefix as an ancestor', () => {
    expect(
      findBaselineActionOverlaps(
        () => ({ Tom: { name: 'A', names: 'X' } }),
        () => ({ Tom: { name: 'A', names: 'Y' } }),
        snapshot(set('Tom.name', 'A', 'B'))
      )
    ).toEqual([]);
  });

  it('allows changes after conflicting actions are removed from the active snapshot', () => {
    expect(
      findBaselineActionOverlaps(
        () => ({ Tom: 1 }),
        () => ({ Tom: 2 }),
        snapshot()
      )
    ).toEqual([]);
  });
});
