import { loadPermissionGrants } from './auth/requirePermission';
import { getUserBlockSummary } from './blocks/server';
import { hasSupabasePublicConfig } from './supabase/config';
import { createClient } from './supabase/server';
import { getCurrentUserContext } from './userActions';

jest.mock('server-only', () => ({}), { virtual: true });
jest.mock('./auth/requirePermission', () => ({ loadPermissionGrants: jest.fn() }));
jest.mock('./blocks/server', () => ({ getUserBlockSummary: jest.fn() }));
jest.mock('./supabase/config', () => ({ hasSupabasePublicConfig: jest.fn() }));
jest.mock('./supabase/server', () => ({ createClient: jest.fn() }));

it('only loads the viewer grants after claims, with no extra profile or block queries', async () => {
  jest.mocked(hasSupabasePublicConfig).mockReturnValue(true);
  const client = {
    auth: { getClaims: async () => ({ data: { claims: { sub: 'viewer' } } }) },
    from: jest.fn(),
    rpc: jest.fn(),
  };
  jest.mocked(createClient).mockResolvedValue(client as never);
  const grants = [
    {
      permission: 'article_version.approve',
      scope: 'global',
      resourceType: null,
      resourceId: null,
    },
  ] as const;
  jest.mocked(loadPermissionGrants).mockResolvedValue([...grants]);
  await expect(getCurrentUserContext()).resolves.toEqual({ userId: 'viewer', grants });
  expect(loadPermissionGrants).toHaveBeenCalledTimes(1);
  expect(client.from).not.toHaveBeenCalled();
  expect(client.rpc).not.toHaveBeenCalled();
  expect(getUserBlockSummary).not.toHaveBeenCalled();
});

it('does not query grants without a session', async () => {
  jest.mocked(hasSupabasePublicConfig).mockReturnValue(true);
  jest
    .mocked(createClient)
    .mockResolvedValue({ auth: { getClaims: async () => ({ data: null }) } } as never);
  await expect(getCurrentUserContext()).resolves.toEqual({ userId: null, grants: [] });
  expect(loadPermissionGrants).not.toHaveBeenCalled();
});
