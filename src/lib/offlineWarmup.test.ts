import { existsSync } from 'node:fs';
import path from 'node:path';

import { getOfflineWarmupImageUrls, warmOfflineImages, warmOfflinePage } from './offlineWarmup';

const setOnlineStatus = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    value: online,
  });
};

describe('offlineWarmup', () => {
  const originalCaches = window.caches;
  const originalImage = window.Image;

  afterEach(() => {
    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: originalCaches,
    });
    Object.defineProperty(window, 'Image', {
      configurable: true,
      value: originalImage,
    });
    setOnlineStatus(true);
  });

  it('should include unique optimized navigation and character images', () => {
    const imageUrls = getOfflineWarmupImageUrls(true);

    expect(imageUrls).toContain('/images/icons/cat-faction.avif');
    expect(imageUrls).toContain('/images/cats/汤姆.grid.avif');
    expect(imageUrls).toContain('/images/mice/杰瑞.grid.avif');
    const portraits = imageUrls.filter(
      (url) => url.startsWith('/images/cats/') || url.startsWith('/images/mice/')
    );
    expect(portraits.every((url) => url.endsWith('.grid.avif'))).toBe(true);
    expect(imageUrls.every((imageUrl) => imageUrl.endsWith('.avif'))).toBe(true);
    expect(new Set(imageUrls).size).toBe(imageUrls.length);
  });

  it('should retain original image formats when optimization is disabled', () => {
    const imageUrls = getOfflineWarmupImageUrls(false);

    expect(imageUrls).toContain('/images/icons/cat-faction.png');
    expect(imageUrls).toContain('/images/cats/汤姆.png');
    expect(imageUrls).toContain('/images/mice/杰瑞.png');
  });

  it('should reference existing source image assets', () => {
    const missingImageUrls = getOfflineWarmupImageUrls(false).filter((imageUrl) => {
      const relativePath = decodeURIComponent(imageUrl).replace(/^\//, '');
      return !existsSync(path.join(process.cwd(), 'public', relativePath));
    });

    expect(missingImageUrls).toEqual([]);
  });

  it('warms only the already displayed originals in addition to the grid portraits', async () => {
    const match = jest.fn(async (_url: string) => ({}) as Response);
    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: { open: async () => ({ match }) },
    });
    const portrait = document.createElement('img');
    Object.defineProperty(portrait, 'currentSrc', {
      value: new URL('/images/cats/汤姆.avif', location.origin).href,
    });
    document.body.append(portrait);
    try {
      await warmOfflineImages(true);
      expect(match.mock.calls.map(([url]) => url)).toEqual([
        ...getOfflineWarmupImageUrls(true),
        '/images/cats/汤姆.avif',
      ]);
    } finally {
      portrait.remove();
    }
  });
  it('should preload only images missing from the runtime cache', async () => {
    const missingImageUrl = '/images/cats/汤姆.grid.avif';
    const loadedImageUrls: string[] = [];
    const match = jest.fn(async (imageUrl: string) =>
      imageUrl === missingImageUrl ? undefined : ({} as Response)
    );
    const open = jest.fn(async () => ({ match }));

    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(imageUrl: string) {
        loadedImageUrls.push(imageUrl);
        queueMicrotask(() => this.onload?.());
      }
    }

    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: { open },
    });
    Object.defineProperty(window, 'Image', {
      configurable: true,
      value: MockImage,
    });
    setOnlineStatus(true);

    await warmOfflineImages(true);

    expect(open).toHaveBeenCalledWith('images');
    expect(loadedImageUrls).toEqual([missingImageUrl]);
  });

  it('warms public HTML and missing same-origin assets, excluding private workflows', async () => {
    const originalFetch = global.fetch;
    const fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => `<script src="/_next/static/chunks/page.js"></script>
        <script src="https://example.test/external.js"></script>
        <link rel="stylesheet" href="/_next/static/chunks/shared.css">`,
    });
    global.fetch = fetch;
    const match = jest.fn(async (url: string) => (url.endsWith('/shared.css') ? {} : undefined));
    Object.defineProperty(window, 'caches', { configurable: true, value: { match } });
    try {
      await warmOfflinePage('/characters/汤姆/');
      expect(fetch.mock.calls).toEqual([
        ['/characters/汤姆/', { headers: { Accept: 'text/html' } }],
        [`${window.location.origin}/_next/static/chunks/page.js`, { cache: 'force-cache' }],
      ]);
      fetch.mockClear();
      for (const route of ['/admin/', '/articles/new/', '/articles/123/edit/', '/api/auth/me'])
        await warmOfflinePage(route);
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      global.fetch = originalFetch;
    }
  });
});
