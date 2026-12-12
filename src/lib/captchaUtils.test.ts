/** @jest-environment node */

import { verifyCaptchaToken } from './captchaUtils';

const mockConfig = {
  NEXT_PUBLIC_CAPTCHA_PROVIDER: 'turnstile',
  NEXT_PUBLIC_CAPTCHA_SITE_KEY: 'primary-site',
  CAPTCHA_SECRET_KEY: 'primary-secret',
  NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY: 'alternative-site',
  HCAPTCHA_FALLBACK_SECRET_KEY: 'alternative-secret',
};

jest.mock('@/env', () => ({
  get env() {
    return mockConfig;
  },
}));
jest.mock('@/lib/supabase/config', () => ({ supabasePublishableKey: undefined }));

beforeEach(() => {
  jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({ success: true }));
});

it.each([
  [undefined, 'challenges.cloudflare.com', 'primary-secret', null],
  ['turnstile', 'challenges.cloudflare.com', 'primary-secret', null],
  ['hcaptcha', 'api.hcaptcha.com', 'alternative-secret', 'alternative-site'],
] as const)(
  'checks %s tokens with the matching credentials',
  async (provider, host, secret, siteKey) => {
    expect(await verifyCaptchaToken('fresh', provider)).toBe(true);
    const [url, options] = jest.mocked(fetch).mock.calls[0]!;
    expect(new URL(String(url)).hostname).toBe(host);
    const params = new URLSearchParams(String(options?.body));
    expect(params.get('response')).toBe('fresh');
    expect(params.get('secret')).toBe(secret);
    expect(params.get('sitekey')).toBe(siteKey);
  }
);

it('supports primary hCaptcha without accepting Turnstile', async () => {
  jest.replaceProperty(mockConfig, 'NEXT_PUBLIC_CAPTCHA_PROVIDER', 'hcaptcha');
  expect(await verifyCaptchaToken('fresh', 'turnstile')).toBe(false);
  expect(await verifyCaptchaToken('fresh')).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(jest.mocked(fetch).mock.calls[0]?.[1]?.body?.toString()).toContain(
    'secret=primary-secret'
  );
});

it.each(['HCAPTCHA_FALLBACK_SECRET_KEY', 'NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY'] as const)(
  'rejects fallback without %s',
  async (key) => {
    jest.replaceProperty(mockConfig, key, '');
    expect(await verifyCaptchaToken('token', 'hcaptcha')).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  }
);

it('preserves disabled primary verification without authorizing a fallback', async () => {
  jest.replaceProperty(mockConfig, 'CAPTCHA_SECRET_KEY', '');
  expect(await verifyCaptchaToken(null)).toBe(true);
  expect(await verifyCaptchaToken('token', 'hcaptcha')).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});

it('rejects invalid tokens and unknown provider choices', async () => {
  expect(await verifyCaptchaToken('token', 'other')).toBe(false);
  expect(await verifyCaptchaToken('token', null)).toBe(false);
  expect(await verifyCaptchaToken('')).toBe(false);
  expect(await verifyCaptchaToken({})).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});

it.each(['turnstile', 'hcaptcha'])('fails closed on %s errors', async (provider) => {
  jest
    .mocked(fetch)
    .mockRejectedValueOnce(new Error('timeout'))
    .mockResolvedValueOnce(Response.json({ success: true }, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ success: false }));
  for (let i = 0; i < 3; i++) expect(await verifyCaptchaToken('token', provider)).toBe(false);
  expect(fetch).toHaveBeenCalledTimes(3);
});
