import { NextRequest, NextResponse } from 'next/server';

import {
  checkUsernameAvailability,
  createSupabaseUsernameAvailabilityDataSource,
} from '@/lib/auth/usernameAvailability';
import { requireNotBlocked } from '@/lib/blocks/server';
import { generateCaptchaProof, verifyCaptchaToken } from '@/lib/captchaUtils';
import { checkRateLimit } from '@/lib/rateLimit';
import { getOptionalSupabaseAdminClient } from '@/lib/supabase/adminClient';
import { createClient } from '@/lib/supabase/server';
import { env } from '@/env';

export async function POST(request: NextRequest) {
  try {
    const rl = await checkRateLimit(request, 'auth', 'auth-check-username');
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: rl.headers }
      );
    }

    const sessionClient = await createClient();
    const { data: claimsData } = await sessionClient.auth.getClaims();
    const blocked = await requireNotBlocked({
      request,
      userId: claimsData?.claims.sub ?? null,
      action: 'create_account',
    });
    if (blocked) return blocked;

    const { username, token, captchaProvider } = await request.json();

    if (!username || typeof username !== 'string') {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 });
    }

    if (!(await verifyCaptchaToken(token, captchaProvider))) {
      return NextResponse.json({ error: 'Captcha verification failed' }, { status: 403 });
    }

    const captchaProof = generateCaptchaProof(username);

    const supabaseAdmin = getOptionalSupabaseAdminClient();
    if (!supabaseAdmin) {
      console.error('Supabase admin client is not configured (missing secret key).');
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    const authEmailDomain = env.NEXT_PUBLIC_SUPABASE_AUTH_USER_EMAIL_DOMAIN;
    if (!authEmailDomain) {
      console.error('Supabase auth user email domain is not configured.');
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    const availability = await checkUsernameAvailability({
      username,
      authEmailDomain,
      dataSource: createSupabaseUsernameAvailabilityDataSource(supabaseAdmin),
    });

    if (availability.status === 'lookup_error') {
      console.error('Supabase username availability error:', availability.error);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    if (availability.status === 'available') {
      return NextResponse.json({ status: 'not_exists', captchaProof });
    }

    if (availability.status === 'auth_email_unavailable') {
      return NextResponse.json({ status: 'unavailable', reason: 'auth_email_already_exists' });
    }

    if (availability.passwordHash) {
      return NextResponse.json({ status: 'exists_with_password', captchaProof });
    }

    return NextResponse.json({ status: 'requires_password_reset' });
  } catch (e) {
    console.error('Check-username error:', e);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
}
