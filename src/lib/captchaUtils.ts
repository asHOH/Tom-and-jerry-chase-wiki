import { createHmac, timingSafeEqual } from 'crypto';

import { supabasePublishableKey } from '@/lib/supabase/config';
import { env } from '@/env';

export async function verifyCaptchaToken(
  token: unknown,
  requestedProvider: unknown = env.NEXT_PUBLIC_CAPTCHA_PROVIDER
): Promise<boolean> {
  const primary = env.NEXT_PUBLIC_CAPTCHA_PROVIDER;
  const fallback = primary === 'turnstile' && requestedProvider === 'hcaptcha';
  if (requestedProvider !== primary && !fallback) return false;

  // Preserve deployments without CAPTCHA. An optional provider must never
  // authorize a request with missing credentials.
  if (!primary || !env.CAPTCHA_SECRET_KEY) return !fallback;
  if (typeof token !== 'string' || !token.trim()) return false;

  const secret = fallback ? env.HCAPTCHA_FALLBACK_SECRET_KEY : env.CAPTCHA_SECRET_KEY;
  const sitekey = fallback
    ? env.NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY
    : env.NEXT_PUBLIC_CAPTCHA_SITE_KEY;
  if (!secret || (fallback && !sitekey)) return false;

  try {
    const params = new URLSearchParams({ response: token, secret });
    if (requestedProvider === 'hcaptcha' && sitekey) params.set('sitekey', sitekey);
    const endpoint =
      requestedProvider === 'hcaptcha'
        ? 'https://api.hcaptcha.com/siteverify'
        : 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
    const response = await fetch(endpoint, {
      method: 'POST',
      body: params,
      signal: AbortSignal.timeout(10000),
    });
    return response.ok && (await response.json()).success === true;
  } catch {
    return false;
  }
}

export function generateCaptchaProof(username: string): string {
  const secret: string = env.CAPTCHA_SECRET_KEY || supabasePublishableKey || '';
  const timestamp = Date.now();
  const payload = `${username}:${timestamp}`;
  const signature = createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}:${signature}`;
}

export function verifyCaptchaProof(token: string, username: string): boolean {
  if (!token) return false;
  const parts = token.split(':');
  if (parts.length !== 3) return false;

  const [tokenUsername, timestampStr, signature] = parts;
  if (tokenUsername !== username) return false;
  if (!timestampStr || !signature) return false;

  const timestamp = parseInt(timestampStr, 10);
  if (isNaN(timestamp)) return false;

  // Token expires in 10 minutes
  if (Date.now() - timestamp > 10 * 60 * 1000) return false;

  const secret: string = env.CAPTCHA_SECRET_KEY || supabasePublishableKey || '';
  const payload = `${username}:${timestamp}`;
  const expectedSignature = createHmac('sha256', secret).update(payload).digest('hex');
  if (expectedSignature.length != signature.length) return false;

  return timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature));
}
