/** @jest-environment node */

import { applyActionEntry, invertActionEntry, type Action } from './diffUtils';

describe('applyActionEntry', () => {
  it('inserts, replaces and removes array items and undoes the batch in reverse', () => {
    const target = { group: { cards: ['a', 'b', 'c'] } };
    const entry: Action[] = [
      { op: 'add', path: 'group.cards.1', oldValue: undefined, newValue: 'x' },
      { op: 'set', path: 'group.cards.2', oldValue: 'b', newValue: 'y' },
      { op: 'delete', path: 'group.cards.0', oldValue: 'a', newValue: undefined },
    ];
    applyActionEntry(target, entry);
    expect(target.group.cards).toEqual(['x', 'y', 'c']);
    applyActionEntry(target, invertActionEntry(entry));
    expect(target.group.cards).toEqual(['a', 'b', 'c']);
  });

  it('creates containers for an undefined set, but not for delete or an undefined add', () => {
    const target = { cards: ['a', 'b'], name: 'old' };
    applyActionEntry(target, [
      { op: 'delete', path: 'name', oldValue: 'old', newValue: undefined },
      { op: 'delete', path: 'absent.0', oldValue: 'a', newValue: undefined },
      { op: 'add', path: 'ignored.0', oldValue: undefined, newValue: undefined },
      { op: 'set', path: 'missing.0', oldValue: 'a', newValue: undefined },
      { op: 'set', path: 'cards.0', oldValue: 'a', newValue: undefined },
    ]);
    expect(target).toStrictEqual({ missing: [], cards: ['b'] });
  });

  it('creates nested objects, replaces non-array parents and clamps insertions to the end', () => {
    const target = { cards: {} };
    applyActionEntry(target, [
      { op: 'set', path: '', oldValue: undefined, newValue: 'ignored' },
      { op: 'set', path: 'cards.0.name', oldValue: undefined, newValue: 'first' },
      { op: 'add', path: 'cards.5', oldValue: undefined, newValue: { name: 'last' } },
    ]);
    expect(target).toEqual({ cards: [{ name: 'first' }, { name: 'last' }] });
  });

  it('continues through the parent exposed by the store after assignment', () => {
    const target = new Proxy<Record<string, unknown>>(
      {},
      {
        set: (root, key, value) => Reflect.set(root, key, structuredClone(value)),
      }
    );
    applyActionEntry(target, {
      op: 'add',
      path: 'group.name',
      oldValue: undefined,
      newValue: 'new',
    });
    expect(target).toEqual({ group: { name: 'new' } });
  });
});
