import { render } from '@testing-library/react';

import Link from './Link';

const mockLink = jest.fn();
jest.mock('next/link', () => (props: unknown) => {
  mockLink(props);
  return null;
});
jest.mock('@/hooks/useNavigation', () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));
jest.mock('@/hooks/useNavigationProgress', () => ({
  useNavigationProgress: () => ({ isNavigatingTo: () => false }),
}));

it.each(['/relations', '/relations/', '/factions/cat', '/factions/mouse/'])(
  'defers speculative downloads for %s only by default',
  (href) => {
    const { rerender } = render(<Link href={href}>Tab</Link>);
    expect(mockLink.mock.lastCall?.[0].prefetch).toBe(false);
    rerender(
      <Link href={href} prefetch>
        Explicit
      </Link>
    );
    expect(mockLink.mock.lastCall?.[0].prefetch).toBe(true);
    rerender(<Link href='/items'>Items</Link>);
    expect(mockLink.mock.lastCall?.[0].prefetch).toBeUndefined();
  }
);
