import { render, screen } from '@testing-library/react';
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
  global.fetch = original;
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
