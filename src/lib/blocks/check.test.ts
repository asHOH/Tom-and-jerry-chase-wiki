import { getOptionalSupabaseAdminClient } from '@/lib/supabase/adminClient';

import { getRequestIp, getUserBlockSummary, normalizeIp } from './check';
import { BLOCK_ACTIONS } from './types';

jest.mock('@/lib/supabase/adminClient', () => ({ getOptionalSupabaseAdminClient: jest.fn() }));

it('starts all read-only checks together and returns blocks in action order', async () => {
  const pending = BLOCK_ACTIONS.map(() => Promise.withResolvers<unknown>());
  const rpc = jest.fn(
    (_name: string, params: { p_action: (typeof BLOCK_ACTIONS)[number] }) =>
      pending[BLOCK_ACTIONS.indexOf(params.p_action)]!.promise
  );
  jest.mocked(getOptionalSupabaseAdminClient).mockReturnValue({ rpc } as never);
  const request = { headers: new Headers({ 'cf-connecting-ip': '203.0.113.9' }) } as Request;
  const result = getUserBlockSummary('viewer', request);
  expect(rpc.mock.calls).toEqual(
    BLOCK_ACTIONS.map((action) => [
      'find_effective_block',
      { p_action: action, p_user_id: 'viewer', p_ip: '203.0.113.9' },
    ])
  );
  for (const [index, check] of [...pending.entries()].reverse()) {
    check.resolve({
      data:
        index === 1
          ? []
          : [{ id: String(index), reason: 'test', expires_at: null, is_autoblock: false }],
      error: null,
    });
  }
  expect((await result).map((block) => block.action)).toEqual(['edit', 'create_account', 'email']);
});

describe('block request IP helpers', () => {
  it.each([
    ['203.0.113.9', '203.0.113.9'],
    ['2001:db8::9', '2001:db8::9'],
    [' unknown ', null],
    [null, null],
  ])('normalizes %s', (value, expected) => {
    expect(normalizeIp(value)).toBe(expected);
  });

  it('uses the trusted proxy header order', () => {
    const request = {
      headers: {
        get: (name: string) =>
          name === 'cf-connecting-ip'
            ? '2001:db8::1'
            : name === 'x-forwarded-for'
              ? '203.0.113.1, 203.0.113.2'
              : null,
      },
    } as unknown as Request;

    expect(getRequestIp(request)).toBe('2001:db8::1');
  });
});
