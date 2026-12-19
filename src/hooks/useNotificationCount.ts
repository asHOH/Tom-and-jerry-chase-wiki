'use client';

import useSWR from 'swr';

type NotificationSummary = { unreadCount?: number };

export const NOTIFICATION_REFRESH_INTERVAL_MS = 2 * 60 * 1000;

const fetcher = async (url: string): Promise<NotificationSummary> => {
  const response = await fetch(url);
  if (!response.ok) return { unreadCount: 0 };
  return (await response.json()) as NotificationSummary;
};

export const NOTIFICATION_COUNT_KEY = '/api/notifications/?countOnly=1';

export const useNotificationCount = (enabled: boolean) => {
  const { data } = useSWR(enabled ? NOTIFICATION_COUNT_KEY : null, fetcher, {
    revalidateOnFocus: true,
    refreshInterval: NOTIFICATION_REFRESH_INTERVAL_MS,
  });
  return data?.unreadCount ?? 0;
};
