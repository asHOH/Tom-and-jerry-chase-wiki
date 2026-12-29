/** @jest-environment node */

import { requirePermission } from '@/lib/auth/requirePermission';
import { requireSupabaseAdminClient } from '@/lib/supabase/adminClient';

import { GET } from './route';

jest.mock('@/lib/auth/requirePermission', () => ({ requirePermission: jest.fn() }));
jest.mock('@/lib/supabase/adminClient', () => ({ requireSupabaseAdminClient: jest.fn() }));
jest.mock('@/lib/auth/permissionResources', () => ({
  getAllStaticPermissionResourceOptions: () => ({}),
}));

const loadHistory = (failedTables: string[]) => {
  jest.mocked(requirePermission).mockResolvedValue({} as never);
  jest.mocked(requireSupabaseAdminClient).mockReturnValue({
    from: (table: string) => ({
      select: () => ({
        order: () => ({
          limit: () =>
            failedTables.includes(table)
              ? { data: null, error: { message: 'unavailable' } }
              : { data: table === 'block_log' ? [{ id: 'log-1' }] : [], error: null },
        }),
      }),
    }),
  } as never);
  return GET(new Request('https://example.com/api/admin/blocks?status=history'));
};

it('keeps history readable and distinguishes failed pickers from empty ones', async () => {
  const response = await loadHistory(['users', 'articles']);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    logs: [{ id: 'log-1' }],
    users: null,
    resourceOptions: { articles: null, 'comments/articles': null, categories: [] },
  });
});

it.each(['blocks', 'block_log'])('does not return empty history when %s fails', async (table) => {
  expect((await loadHistory([table])).status).toBe(500);
});
