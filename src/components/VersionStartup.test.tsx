import { act, render, screen } from '@testing-library/react';
import { SWRConfig } from 'swr';

import { VersionChecker } from './VersionChecker';
import { VersionDisplay } from './VersionDisplay';

const mockInfo = jest.fn();
jest.mock('@/context/ToastContext', () => ({ useToast: () => ({ info: mockInfo }) }));
jest.mock('@/lib/localStorage', () => ({
  storage: { getItem: () => null, setItem: () => true },
  StorageKey: { LatestSeenVersion: 'seen' },
}));

const original = global.fetch;
const response = {
  ok: true,
  json: async () => ({
    version: 'v1',
    buildTime: '2026-12-01T12:00:00',
    environment: 'production',
  }),
} as Response;
afterEach(() => {
  jest.useRealTimers();
  global.fetch = original;
});

it('runs the 30-second follow-up only once, then polls every five minutes', async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn().mockResolvedValue(response);
  await act(async () => {
    render(<VersionChecker />);
  });
  const advance = async (ms: number) => {
    await act(async () => {
      await jest.advanceTimersByTimeAsync(ms);
    });
  };
  expect(global.fetch).toHaveBeenCalledTimes(1);
  await advance(30_000);
  expect(global.fetch).toHaveBeenCalledTimes(2);
  await advance(30_000);
  expect(global.fetch).toHaveBeenCalledTimes(2);
  await advance(240_000);
  expect(global.fetch).toHaveBeenCalledTimes(3);
  await advance(300_000);
  expect(global.fetch).toHaveBeenCalledTimes(4);
  await act(async () => {
    window.dispatchEvent(new Event('offline'));
  });
  await advance(300_000);
  expect(global.fetch).toHaveBeenCalledTimes(4);
});

it('shares the initial version request between the checker and footer', async () => {
  const pending = Promise.withResolvers<Response>();
  global.fetch = jest.fn(() => pending.promise);
  render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <VersionDisplay />
      <VersionChecker />
    </SWRConfig>
  );
  expect(global.fetch).toHaveBeenCalledTimes(1);
  pending.resolve(response);
  await screen.findByText('版本：12月1日');
  expect(global.fetch).toHaveBeenCalledTimes(1);
});
