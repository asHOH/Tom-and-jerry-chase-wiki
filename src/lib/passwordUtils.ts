import 'server-only';

import * as crypto from 'crypto';

import { checkLocalPasswordStrength, MIN_LENGTH, type PasswordStrength } from './passwordStrength';

export async function checkPasswordStrength(password: string): Promise<PasswordStrength> {
  if (password && password.length >= MIN_LENGTH && (await checkHaveIBeenPwned(password))) {
    return { strength: 1, reason: '此密码已在数据泄露中出现，请更换密码' };
  }
  return checkLocalPasswordStrength(password);
}

async function checkHaveIBeenPwned(password: string): Promise<boolean> {
  try {
    const sha1Hash = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = sha1Hash.substring(0, 5);
    const suffix = sha1Hash.substring(5);

    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        'Add-Padding': 'true',
      },
    });

    if (!response.ok) {
      console.warn('Have I Been Pwned API request failed, skipping check');
      return false;
    }

    const data = await response.text();
    const hashes = data.split('\n');

    return hashes.some((line) => {
      const [hashSuffix] = line.split(':');
      return hashSuffix === suffix;
    });
  } catch (error) {
    console.warn('Error checking Have I Been Pwned API:', error);
    return false;
  }
}
