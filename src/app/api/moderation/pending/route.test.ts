import type { NextRequest } from 'next/server';

import { requirePermission } from '@/lib/auth/requirePermission';

import { GET } from './route';

jest.mock('@/lib/auth/requirePermission', () => ({ requirePermission: jest.fn() }));
jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: { status: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    }),
  },
}));

const submissions = [
  { article_id: 'a', status: 'pending' },
  { article_id: 'a', status: 'pending' },
  { article_id: 'b', status: 'pending' },
  { article_id: 'c', status: 'rejected' },
];
const inIds = jest.fn();
const select = jest.fn(() => ({ in: inIds }));
const rpc = jest.fn();
const request = {} as NextRequest;

beforeEach(() => {
  rpc.mockResolvedValue({ data: submissions, error: null });
  jest.mocked(requirePermission).mockResolvedValue({
    userId: 'reviewer',
    supabase: { rpc, from: () => ({ select }) },
    grants: [],
  } as never);
});

it('loads the current publication once per pending article, excluding rejected-only articles', async () => {
  const version = { id: 'published', content: '<p>当前版本</p>' };
  inIds.mockResolvedValue({
    data: [
      { id: 'a', current_version_id: version.id, current_version: version },
      { id: 'b', current_version_id: null, current_version: null },
    ],
    error: null,
  });
  const response = await GET(request);
  expect(rpc).toHaveBeenCalledWith('get_pending_versions_for_moderation');
  expect(select).toHaveBeenCalledWith(expect.stringContaining('!articles_current_version_id_fkey'));
  expect(inIds).toHaveBeenCalledWith('id', ['a', 'b']);
  expect(await response.json()).toEqual({
    submissions,
    count: 4,
    published: { a: version, b: null },
  });
});

it('keeps the queue usable when the comparison lookup fails', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  inIds.mockResolvedValue({ data: null, error: { message: 'unavailable' } });
  const response = await GET(request);
  expect(await response.json()).toEqual({ submissions, count: 4, published: {} });
});

it('does not read submissions or published content when access is denied', async () => {
  jest.mocked(requirePermission).mockResolvedValue({ error: { status: 403 } } as never);
  expect((await GET(request)).status).toBe(403);
  expect(rpc).not.toHaveBeenCalled();
  expect(select).not.toHaveBeenCalled();
});
