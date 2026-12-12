import type { env } from '@/env';

export type CaptchaProvider = typeof env.NEXT_PUBLIC_CAPTCHA_PROVIDER;
export type CaptchaIssue = 'error' | 'expired' | 'load';

export type CaptchaWidgetProps = {
  siteKey: string;
  size: 'compact' | 'normal';
  theme: 'dark' | 'light';
  onVerify: (token: string) => void;
  onFailure: (issue: CaptchaIssue) => void;
};
