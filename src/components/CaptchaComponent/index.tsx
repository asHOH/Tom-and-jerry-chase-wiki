'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

import Button from '@/components/ui/Button';
import { env } from '@/env';

import type { CaptchaIssue, CaptchaProvider, CaptchaWidgetProps } from './types';

const Turnstile = dynamic(() => import('./TurnstileComponent'), { ssr: false });
const HCaptcha = dynamic(() => import('./HCaptchaComponent'), { ssr: false });

const messages = {
  load: '验证码加载失败，请重试。',
  error: '验证未通过，请重试。',
  expired: '验证已过期，请重新验证。',
};

type Props = Pick<CaptchaWidgetProps, 'onVerify' | 'onFailure'> & {
  provider: NonNullable<CaptchaProvider>;
  verified: boolean;
  issue: CaptchaIssue | null;
  onRestart: (provider: CaptchaProvider) => void;
};

export default function CaptchaComponent({
  provider,
  verified,
  issue,
  onRestart,
  ...callbacks
}: Props) {
  const [slow, setSlow] = useState(false);
  // Changing widget options can discard a solved challenge. Keep them stable
  // until the next attempt, even if the device rotates.
  const [appearance] = useState<Pick<CaptchaWidgetProps, 'size' | 'theme'>>(() => ({
    size: typeof window !== 'undefined' && window.innerWidth < 360 ? 'compact' : 'normal',
    theme:
      typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light',
  }));
  const canSwitch =
    env.NEXT_PUBLIC_CAPTCHA_PROVIDER === 'turnstile' &&
    !!env.NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY;

  useEffect(() => {
    if (verified || issue) return;
    // A blocked iframe may never report an error. Keep an active challenge usable.
    const timeout = setTimeout(() => setSlow(true), 12000);
    return () => clearTimeout(timeout);
  }, [provider, verified, issue]);

  const Widget = provider === 'turnstile' ? Turnstile : HCaptcha;
  const siteKey =
    canSwitch && provider === 'hcaptcha'
      ? env.NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY
      : env.NEXT_PUBLIC_CAPTCHA_SITE_KEY;
  const alternative = provider === 'turnstile' ? 'hcaptcha' : 'turnstile';
  const showRecovery = !verified && (issue || slow);
  return (
    <div className='my-3 space-y-2'>
      {!issue && <Widget siteKey={siteKey!} {...appearance} {...callbacks} />}
      {showRecovery && (
        <p role='status' className='text-muted-foreground text-sm'>
          {issue ? messages[issue] : '验证遇到问题？'}
        </p>
      )}
      {(showRecovery || (canSwitch && provider === 'hcaptcha' && !verified)) && (
        <div className='flex flex-wrap gap-2'>
          {showRecovery && (
            <Button size='sm' variant='secondary' onClick={() => onRestart(provider)}>
              重新验证
            </Button>
          )}
          {canSwitch && (
            <Button size='sm' variant='ghost' onClick={() => onRestart(alternative)}>
              切换到 {alternative === 'hcaptcha' ? 'hCaptcha' : 'Turnstile'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
