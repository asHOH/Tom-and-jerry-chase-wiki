import { getUserBlockSummary } from '@/lib/blocks/server';
import { createClient } from '@/lib/supabase/server';

import { GET } from './route';

jest.mock('next/server', () => ({
  NextResponse: { json: (body: unknown) => ({ json: async () => body }) },
}));
jest.mock('@/lib/supabase/config', () => ({ hasSupabasePublicConfig: () => true }));
jest.mock('@/lib/supabase/server', () => ({ createClient: jest.fn() }));
jest.mock('@/lib/blocks/server', () => ({ getUserBlockSummary: jest.fn() }));
jest.mock('@/lib/auth/requirePermission', () => ({ loadPermissionGrants: async () => [] }));

it('starts the summary while the group query is unresolved', async () => {
  const groups = Promise.withResolvers<{ data: { id: string; name: string }[] }>();
  const started = Promise.withResolvers<void>();
  const select = jest.fn().mockReturnThis();
  const query = {
    select,
    eq: jest.fn().mockReturnThis(),
    single: async () => ({ data: { nickname: 'N' } }),
    data: [{ group_id: 'g' }],
    in: () => {
      started.resolve();
      return groups.promise;
    },
  };
  jest.mocked(createClient).mockResolvedValue({
    auth: { getClaims: async () => ({ data: { claims: { sub: 'u' } } }) },
    from: () => query,
  } as never);
  const summary = Promise.withResolvers<Awaited<ReturnType<typeof getUserBlockSummary>>>();
  jest.mocked(getUserBlockSummary).mockReturnValue(summary.promise);
  const request = {} as Request;
  const response = GET(request);
  await started.promise;
  expect(getUserBlockSummary).toHaveBeenCalledWith('u', request);
  summary.resolve([]);
  groups.resolve({ data: [{ id: 'g', name: 'G' }] });
  await expect((await response).json()).resolves.toEqual({
    nickname: 'N',
    grants: [],
    groups: [{ id: 'g', name: 'G' }],
    blockSummary: [],
  });
});
