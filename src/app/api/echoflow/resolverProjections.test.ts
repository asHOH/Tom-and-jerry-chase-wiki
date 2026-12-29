import { getResolvers } from './resolvers';

jest.mock('server-only', () => ({}), { virtual: true });
jest.mock('@/lib/articles/serverQueries', () => ({}));
jest.mock('@/features/actor-profiles/selectors', () => ({ getOptionalActorProfile: () => null }));
jest.mock('@/lib/gameData/published/publishedSnapshot', () => ({
  getPublishedDomainReadModel: async (domain: string) => ({
    data:
      domain === 'characters'
        ? { empty: { relations: 'legacy' }, mapped: {} }
        : { tied: {}, newer: {}, batchOnly: {}, range: {}, online: {}, missing: {} },
  }),
}));
jest.mock('@/features/characters/utils/relations', () => {
  const { getCharacterRelation } = jest.requireActual('@/features/characters/utils/relations');
  const empty = getCharacterRelation({}, 'empty');
  return {
    getCharacterRelation: (_characters: unknown, id: string) =>
      id === 'empty' ? empty : { ...empty, advantageModes: [{ name: 'mode' }] },
  };
});
jest.mock('@/data/wikiHistory', () => {
  const { WikiChangeType } = jest.requireActual('@/data/types');
  const update = (name: string) => ({
    item: { type: 'item', name },
    changeType: WikiChangeType.UPDATE,
  });
  return {
    wikiHistoryData: [
      {
        year: 2026,
        events: [
          {
            date: '1.4',
            details: {
              data: {
                changes: [update('tied')],
                batchChanges: [{ changes: [update('newer'), update('batchOnly')] }],
              },
            },
          },
          { date: '1.3-1.5', details: { data: { changes: [update('range'), update('tied')] } } },
        ],
      },
    ],
  };
});
jest.mock('@/lib/gameData/publicActions', () => ({
  getEntityUpdateHistory: async () =>
    new Map([
      ['items:tied', { updatedAt: new Date(2026, 0, 4).toISOString() }],
      ['items:newer', { updatedAt: '2026-02-01T00:00:00Z' }],
      ['items:range', { updatedAt: '2026-02-01T00:00:00Z' }],
      ['items:online', { updatedAt: '2025-01-01T00:00:00Z' }],
    ]),
}));

it('keeps the first wiki date unless an online update is strictly newer', async () => {
  const { items } = await getResolvers();
  const date = async (id: string) => (await items!.detail!(id))?.meta.updatedAt;
  expect(await date('tied')).toBe('2026-1.4');
  expect(await date('newer')).toBe('2026-02-01T00:00:00Z');
  expect(await date('batchOnly')).toBe('2026-1.4');
  expect(await date('range')).toBe('2026-1.3-1.5');
  expect(await date('online')).toBe('2025-01-01T00:00:00Z');
  expect(await date('missing')).toBeUndefined();
});

it('omits empty character relations but retains them on both recommendation paths', async () => {
  const { characters, recommended } = await getResolvers();
  const empty = { id: 'empty', relations: undefined };
  const mapped = { id: 'mapped', relations: { advantageModes: [{ name: 'mode' }] } };
  expect((await characters!.detail!('empty'))?.data).toMatchObject(empty);
  expect((await characters!.detail!('mapped'))?.data).toMatchObject(mapped);
  expect((await characters!.fullData!()).data).toMatchObject([empty, mapped]);
  const expected = [{ id: 'empty', relations: { advantageModes: [] } }, mapped];
  expect((await recommended!.list()).data).toMatchObject(expected);
  expect((await recommended!.fullData!()).data).toMatchObject(expected);
});
