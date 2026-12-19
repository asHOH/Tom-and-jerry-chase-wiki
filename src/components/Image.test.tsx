import { render } from '@testing-library/react';

import Image from './Image';

jest.mock('@/env', () => ({ env: {} }));
const mockImage = jest.fn();
jest.mock('next/image', () => (props: unknown) => {
  mockImage(props);
  return null;
});

it.each(['preload', 'priority'] as const)(
  'loads the selected picture eagerly without forwarding %s to the PNG',
  (flag) => {
    const { container } = render(
      <Image src='/images/icon.png' alt='' width={36} height={36} {...{ [flag]: true }} />
    );
    expect(container.querySelector('source[type="image/avif"]')).toHaveAttribute(
      'srcset',
      '/images/icon.avif'
    );
    expect(mockImage.mock.calls[0]?.[0]).toMatchObject({
      src: '/images/icon.png',
      loading: 'eager',
      unoptimized: true,
    });
    expect(mockImage.mock.calls[0]?.[0].preload).toBeFalsy();
    expect(mockImage.mock.calls[0]?.[0].priority).toBeFalsy();
  }
);

it('respects lazy pictures and passes external images through unchanged', () => {
  const { rerender } = render(
    <Image src='/images/icon.png' alt='' width={36} height={36} loading='lazy' />
  );
  expect(mockImage.mock.calls[0]?.[0].loading).toBe('lazy');
  rerender(<Image src='https://example.com/icon.png' alt='' width={36} height={36} preload />);
  expect(mockImage.mock.lastCall?.[0].preload).toBe(true);
});
