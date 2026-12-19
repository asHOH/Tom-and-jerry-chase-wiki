import { fetchVersionInfo } from './fetchVersionInfo';

it('shares only concurrent checks, retries a failure and uses the canonical uncached URL', async () => {
  const original = global.fetch;
  const request = jest
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 503, statusText: 'unavailable' })
    .mockResolvedValue({ ok: true, json: async () => ({ version: 'new' }) });
  global.fetch = request;
  try {
    const first = fetchVersionInfo();
    expect(fetchVersionInfo()).toBe(first);
    await expect(first).rejects.toThrow('503');
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(
      expect.stringMatching(/^\/api\/version\/\?_t=\d+$/),
      expect.objectContaining({ cache: 'no-store' })
    );
    await expect(fetchVersionInfo()).resolves.toEqual({ version: 'new' });
    await fetchVersionInfo();
    expect(request).toHaveBeenCalledTimes(3);
  } finally {
    global.fetch = original;
  }
});
