/** @jest-environment node */

import { requirePermission } from '@/lib/auth/requirePermission';

import { GET } from './route';

jest.mock('@/lib/auth/requirePermission', () => ({ requirePermission: jest.fn() }));

it('distinguishes a failed membership lookup from a successful empty membership list', async () => {
  const user = { id: 'user-1', nickname: 'Alice' };
  const memberships = jest
    .fn()
    .mockResolvedValueOnce({ data: null, error: { message: 'unavailable' } })
    .mockResolvedValueOnce({ data: [], error: null });
  const from = (table: string) => ({
    select: table === 'users' ? async () => ({ data: [user], error: null }) : memberships,
  });
  jest.mocked(requirePermission).mockResolvedValue({ supabase: { from } } as never);

  expect((await GET()).status).toBe(500);
  const response = await GET();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual([{ ...user, groupIds: [] }]);
});
