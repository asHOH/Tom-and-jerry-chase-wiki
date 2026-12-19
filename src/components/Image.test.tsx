import { render } from '@testing-library/react';

import Image from './Image';
import GameImage from './ui/GameImage';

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

it.each([
  ['CHARACTER_CARD', '/images/cats/汤姆.png', '/images/cats/汤姆.grid'],
  ['CHARACTER_CARD', '/images/mice/杰瑞.png', '/images/mice/杰瑞.grid'],
  ['CARD_DETAILS', '/images/cats/汤姆.png', '/images/cats/汤姆'],
  ['CHARACTER_CARD', '/images/icons/cat.png', '/images/icons/cat'],
] as const)(
  'uses the right generated formats for %s with %s and preserves its original fallback',
  (size, src, base) => {
    const { container } = render(<GameImage src={src} alt='' size={size} />);
    expect(container.querySelector('source[type="image/avif"]')).toHaveAttribute(
      'srcset',
      base + '.avif'
    );
    expect(container.querySelector('source[type="image/webp"]')).toHaveAttribute(
      'srcset',
      base + '.webp'
    );
    expect(mockImage.mock.lastCall?.[0].src).toBe(src);
    expect(mockImage.mock.lastCall?.[0]).not.toHaveProperty('portraitThumbnail');
  }
);
