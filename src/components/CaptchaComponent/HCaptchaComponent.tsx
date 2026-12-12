import HCaptcha from '@hcaptcha/react-hcaptcha';

import type { CaptchaWidgetProps } from './types';

export default function HCaptchaComponent({
  siteKey,
  onVerify,
  onFailure,
  size,
  theme,
}: CaptchaWidgetProps) {
  return (
    <HCaptcha
      sitekey={siteKey}
      theme={theme}
      size={size}
      onVerify={onVerify}
      onExpire={() => onFailure('expired')}
      onChalExpired={() => onFailure('expired')}
      onError={(error) => onFailure(error === 'script-error' ? 'load' : 'error')}
    />
  );
}
