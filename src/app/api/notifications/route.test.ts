import type { NextRequest } from 'next/server';

import { createClient } from '@/lib/supabase/server';

import { GET } from './route';

jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: { status: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    }),
  },
}));
jest.mock('@/lib/supabase/server', () => ({ createClient: jest.fn() }));

const request = (params: string) =>
  ({ nextUrl: new URL('https://wiki.test/api/notifications/?' + params) }) as NextRequest;

function mockClient(sub: string | null) {
  const unread = {
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    is: jest.fn().mockResolvedValue({ count: 4 }),
  };
  const list = {
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockResolvedValue({ data: [{ id: '1' }] }),
  };
  const from = jest.fn().mockReturnValueOnce(unread).mockReturnValueOnce(list);
  jest.mocked(createClient).mockResolvedValue({
    auth: { getClaims: async () => ({ data: { claims: { sub } } }) },
    from,
  } as never);
  return { unread, list, from };
}
it('uses only a scoped unread HEAD count for the badge', async () => {
  const { unread, from } = mockClient('u');
  await expect((await GET(request('countOnly=1'))).json()).resolves.toEqual({ unreadCount: 4 });
  expect(from).toHaveBeenCalledTimes(1);
  expect(unread.select).toHaveBeenCalledWith('id', { count: 'exact', head: true });
  expect(unread.eq).toHaveBeenCalledWith('user_id', 'u');
  expect(unread.is).toHaveBeenCalledWith('read_at', null);
});
it('includes the page and count for ordinary requests', async () => {
  const { list } = mockClient('u');
  await expect((await GET(request('filter=all'))).json()).resolves.toEqual({
    notifications: [{ id: '1' }],
    unreadCount: 4,
    nextCursor: null,
  });
  expect(list.limit).toHaveBeenCalledWith(21);
});
it('rejects unauthenticated count requests before querying', async () => {
  const { from } = mockClient(null);
  expect((await GET(request('countOnly=1'))).status).toBe(401);
  expect(from).not.toHaveBeenCalled();
});
