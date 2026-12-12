import { useEffect } from 'react';
import { DEFAULT_SCRIPT_ID, Turnstile } from '@marsidev/react-turnstile';

import type { CaptchaWidgetProps } from './types';

export default function TurnstileComponent({
  siteKey,
  onVerify,
  onFailure,
  size,
  theme,
}: CaptchaWidgetProps) {
  useEffect(() => {
    // The loader reuses an existing script by ID, even if the request stalled.
    return () => {
      if (!window.turnstile) document.getElementById(DEFAULT_SCRIPT_ID)?.remove();
    };
  }, []);

  return (
    <Turnstile
      siteKey={siteKey}
      options={{ size, theme }}
      scriptOptions={{ onError: () => onFailure('load') }}
      onSuccess={onVerify}
      onError={() => onFailure('error')}
      onUnsupported={() => onFailure('load')}
      onExpire={() => onFailure('expired')}
      onTimeout={() => onFailure('expired')}
    />
  );
}
