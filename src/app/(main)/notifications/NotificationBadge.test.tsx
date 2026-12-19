import { fireEvent, render, screen } from '@testing-library/react';
import { SWRConfig } from 'swr';

import { useNotificationCount } from '@/hooks/useNotificationCount';

import NotificationsClient from './NotificationsClient';

jest.mock('@/components/Link', () => ({ __esModule: true, default: 'a' }));

function Badge() {
  return <output>Badge {useNotificationCount(true)}</output>;
}

it('ignores the old badge page and refreshes both keys after marking all read', async () => {
  const original = global.fetch;
  let unreadCount = 1;
  const requests: string[] = [];
  global.fetch = jest.fn(async (url, options) => {
    requests.push(String(url));
    if (options?.method === 'PATCH') unreadCount = 0;
    return {
      ok: true,
      json: async () => ({ unreadCount, notifications: [], nextCursor: null }),
    } as Response;
  });
  try {
    const oldBadge = { data: { unreadCount: 0, notifications: [], nextCursor: null } };
    render(
      <SWRConfig value={{ provider: () => new Map([['/api/notifications?filter=all', oldBadge]]) }}>
        <Badge />
        <NotificationsClient />
      </SWRConfig>
    );
    await screen.findByText('Badge 1');
    fireEvent.click(await screen.findByRole('button', { name: '全部标为已读' }));
    await screen.findByText('Badge 0');
    expect(requests.filter((url) => url === '/api/notifications/?countOnly=1')).toHaveLength(2);
    expect(requests.filter((url) => url.includes('filter=all'))).toHaveLength(2);
  } finally {
    global.fetch = original;
  }
});
