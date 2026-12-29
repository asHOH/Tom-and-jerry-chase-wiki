/** @jest-environment node */

import { getActiveBlock } from '@/lib/blocks/check';
import { createClient } from '@/lib/supabase/server';

import { requirePermission, requirePermissionOrAnonymous } from './requirePermission';

jest.mock('@/lib/supabase/server', () => ({ createClient: jest.fn() }));
jest.mock('@/lib/blocks/check', () => ({ getActiveBlock: jest.fn() }));
jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: { status?: number }) => ({
      body,
      status: init?.status ?? 200,
    }),
  },
}));

const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>;

const client = (authenticated: boolean, rows: unknown[]) =>
  ({
    auth: {
      getClaims: jest.fn().mockResolvedValue({
        data: authenticated ? { claims: { sub: 'user-1' } } : null,
      }),
    },
    rpc: jest.fn().mockResolvedValue({ data: rows, error: null }),
  }) as never;

describe('requirePermission', () => {
  it('returns 401 for an unauthenticated caller', async () => {
    mockCreateClient.mockResolvedValue(client(false, []));
    const result = await requirePermission('article.create', undefined, 'all', {
      blockAction: 'edit',
    });
    expect('error' in result && result.error.status).toBe(401);
    expect(getActiveBlock).not.toHaveBeenCalled();
  });

  it('preserves an anonymous caller for explicitly anonymous-capable routes', async () => {
    mockCreateClient.mockResolvedValue(client(false, []));
    const result = await requirePermissionOrAnonymous('game_data_action.create');
    expect(result).toMatchObject({ userId: null, grants: [] });
    expect('error' in result).toBe(false);
  });

  it('returns 403 when an instance grant does not match the context', async () => {
    mockCreateClient.mockResolvedValue(
      client(true, [
        {
          permission_key: 'article.update_any',
          scope: 'resource',
          resource_type: 'articles',
          resource_id: 'article-1',
        },
      ])
    );
    const result = await requirePermission('article.update_any', {
      resourceType: 'articles',
      resourceId: 'article-2',
    });
    expect('error' in result && result.error.status).toBe(403);
  });

  it('requires every resource in an atomic batch', async () => {
    mockCreateClient.mockResolvedValue(
      client(true, [
        {
          permission_key: 'relation.update',
          scope: 'resource',
          resource_type: 'characters',
          resource_id: 'Tom',
        },
      ])
    );
    const result = await requirePermission('relation.update', [
      { resourceType: 'characters', resourceId: 'Tom' },
      { resourceType: 'characters', resourceId: 'Jerry' },
    ]);
    expect('error' in result && result.error.status).toBe(403);
  });

  it('accepts a matching resource-type grant', async () => {
    mockCreateClient.mockResolvedValue(
      client(true, [
        {
          permission_key: 'comment.moderate',
          scope: 'resource_type',
          resource_type: 'comments/articles',
          resource_id: null,
        },
      ])
    );
    const result = await requirePermission('comment.moderate', {
      resourceType: 'comments/articles',
      resourceId: 'article-1',
    });
    expect('error' in result).toBe(false);
  });

  const tomGrant = {
    permission_key: 'game_data_action.create',
    scope: 'resource',
    resource_type: 'characters',
    resource_id: 'Tom',
  };
  const tom = { resourceType: 'characters', resourceId: 'Tom' };
  const jerry = { resourceType: 'characters', resourceId: 'Jerry' };

  it.each([requirePermission, requirePermissionOrAnonymous])(
    '%p requires a grant even before resources are known and accepts either permission key',
    async (guard) => {
      const keys = ['relation.update', 'game_data_action.create'] as const;
      mockCreateClient
        .mockResolvedValueOnce(client(true, []))
        .mockResolvedValueOnce(client(true, [tomGrant]));
      expect(await guard(keys)).toMatchObject({ error: { status: 403 } });
      expect(await guard(keys)).toMatchObject({ userId: 'user-1' });
    }
  );

  it('does not pool different permission keys across an atomic batch', async () => {
    mockCreateClient.mockResolvedValue(
      client(true, [
        tomGrant,
        { ...tomGrant, permission_key: 'relation.update', resource_id: 'Jerry' },
      ])
    );
    const keys = ['relation.update', 'game_data_action.create'] as const;
    expect(await requirePermissionOrAnonymous(keys, [tom, jerry])).toMatchObject({
      error: { status: 403 },
    });
    expect(await requirePermissionOrAnonymous(keys, [tom, jerry], 'any')).toMatchObject({
      userId: 'user-1',
    });
    expect(
      await requirePermissionOrAnonymous(keys, [tom, { ...jerry, resourceId: ' ' }], 'any')
    ).toMatchObject({ error: { status: 403 } });
  });

  it.each([
    { guard: requirePermission, signedIn: true },
    { guard: requirePermissionOrAnonymous, signedIn: true },
    { guard: requirePermissionOrAnonymous, signedIn: false },
  ])(
    '$guard.name checks edit blocks with the request and resource (signed in: $signedIn)',
    async ({ guard, signedIn }) => {
      const request = new Request('https://www.tjwiki.com/api/game-data-actions');
      mockCreateClient.mockResolvedValue(client(signedIn, [tomGrant]));
      jest.mocked(getActiveBlock).mockResolvedValueOnce({
        id: 'block-1',
        action: 'edit',
        reason: 'blocked',
        expiresAt: null,
        isAutoblock: false,
        targetType: 'ip',
        hardBlock: true,
        parentBlockId: null,
        resourceType: 'characters',
        resourceId: 'Tom',
      });
      const result = await guard('game_data_action.create', tom, 'all', {
        request,
        blockAction: 'edit',
      });
      expect(getActiveBlock).toHaveBeenCalledWith(
        expect.objectContaining({
          request,
          action: 'edit',
          userId: signedIn ? 'user-1' : null,
          contexts: [tom],
        })
      );
      expect(result).toMatchObject({ error: { status: 403, body: { error: 'blocked' } } });
    }
  );
});
