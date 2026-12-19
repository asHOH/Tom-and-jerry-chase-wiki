import React, { type JSX } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import * as passwordUtils from '@/lib/passwordStrength';
import { env } from '@/env';

import type { CaptchaWidgetProps } from './CaptchaComponent/types';
import LoginDialog from './LoginDialog';

const mockConvertToPinyin = jest.fn(async (value: string) => value);

jest.mock('@/lib/passwordStrength', () => {
  const actual =
    jest.requireActual<typeof import('@/lib/passwordStrength')>('@/lib/passwordStrength');
  return { ...actual, checkLocalPasswordStrength: jest.fn(actual.checkLocalPasswordStrength) };
});

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    refresh: jest.fn(),
  }),
}));

jest.mock('@/lib/pinyinUtils', () => ({
  convertToPinyin: (value: string) => mockConvertToPinyin(value),
}));

jest.mock('@/env', () => ({
  env: {
    NEXT_PUBLIC_CAPTCHA_PROVIDER: 'turnstile',
    NEXT_PUBLIC_CAPTCHA_SITE_KEY: 'turnstile-site',
    NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY: 'hcaptcha-site',
  },
}));

let mockLastVerify: CaptchaWidgetProps['onVerify'];
jest.mock('./CaptchaComponent/TurnstileComponent', () => ({
  __esModule: true,
  default: ({ onVerify, onFailure }: CaptchaWidgetProps) => {
    mockLastVerify = onVerify;
    return (
      <>
        <button type='button' onClick={() => onVerify('captcha-token')}>
          通过验证码
        </button>
        <button type='button' onClick={() => onFailure('load')}>
          加载失败
        </button>
        <button type='button' onClick={() => onFailure('expired')}>
          验证码过期
        </button>
      </>
    );
  },
}));
jest.mock('./CaptchaComponent/HCaptchaComponent', () => ({
  __esModule: true,
  default: ({ onVerify, siteKey }: CaptchaWidgetProps) => (
    <button type='button' onClick={() => onVerify('fresh-token')}>
      {siteKey}
    </button>
  ),
}));

jest.mock('motion/react', () => {
  const ReactModule = jest.requireActual<typeof import('react')>('react');
  const motionOnlyProps = new Set(['animate', 'exit', 'initial', 'transition']);

  const MockMotionDiv = ReactModule.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
  >(({ children, ...props }, ref) => {
    const htmlProps = Object.fromEntries(
      Object.entries(props).filter(([key]) => !motionOnlyProps.has(key))
    ) as React.HTMLAttributes<HTMLDivElement>;

    return ReactModule.createElement('div', { ...htmlProps, ref }, children);
  });
  MockMotionDiv.displayName = 'MockMotion(div)';

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    m: { div: MockMotionDiv },
    useReducedMotion: () => false,
  } satisfies {
    AnimatePresence: (props: { children: React.ReactNode }) => JSX.Element;
    m: { div: typeof MockMotionDiv };
    useReducedMotion: () => boolean;
  };
});

describe('LoginDialog', () => {
  const originalFetch = global.fetch;
  const strongPassword = 'StrongPassword!2026';

  async function enterRegistration() {
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'tester' } });
    fireEvent.click(await screen.findByRole('button', { name: '通过验证码' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '继续' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: '继续' }));
    await screen.findByRole('heading', { name: '创建账户' });
  }

  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'not_exists', captchaProof: 'captcha-proof' }),
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it.each([false, true])('labels the login fields when isMobile=%s', async (isMobile) => {
    jest.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'exists_with_password', captchaProof: 'captcha-proof' }),
    } as Response);
    render(<LoginDialog open onClose={jest.fn()} isMobile={isMobile} />);

    const username = screen.getByRole('textbox', { name: '用户名' });
    fireEvent.change(username, { target: { value: 'tester' } });
    expect(username).toHaveAccessibleName('用户名');
    fireEvent.click(await screen.findByRole('button', { name: '通过验证码' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '继续' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: '继续' }));

    const password = await screen.findByLabelText('密码');
    expect(password).toHaveAttribute('type', 'password');
    expect(password).toHaveAccessibleName('密码');
    fireEvent.change(password, { target: { value: strongPassword } });
    expect(password).toHaveValue(strongPassword);
    expect(password).toHaveAccessibleName('密码');
  });

  it('offers hCaptcha on failure and ignores callbacks from the old widget', async () => {
    render(<LoginDialog open onClose={jest.fn()} isMobile />);
    fireEvent.change(screen.getByLabelText('用户名'), { target: { value: 'tester' } });
    const failed = await screen.findByText('加载失败');
    expect(screen.queryByText('切换到 hCaptcha')).not.toBeInTheDocument();
    const stale = mockLastVerify;
    fireEvent.click(failed);
    fireEvent.click(screen.getByText('切换到 hCaptcha'));
    const fallback = await screen.findByText('hcaptcha-site');
    expect(screen.getByRole('group', { name: '人机验证' })).toHaveFocus();
    act(() => stale('late-token'));
    expect(screen.getByText('继续')).toBeDisabled();
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(fallback);
    fireEvent.click(screen.getByText('继续'));
    await screen.findByText('创建账户');
    expect(fetch).toHaveBeenCalledWith(
      '/api/auth/check-username',
      expect.objectContaining({
        body: JSON.stringify({
          username: 'tester',
          token: 'fresh-token',
          captchaProvider: 'hcaptcha',
        }),
      })
    );
  });

  it('requires a new token after expiry, server rejection and an uncertain response', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Captcha verification failed' }),
      } as Response)
      .mockRejectedValueOnce(new Error('offline'));
    render(<LoginDialog open onClose={jest.fn()} isMobile />);
    fireEvent.change(screen.getByLabelText('用户名'), { target: { value: 'tester' } });
    const submit = screen.getByText('继续');
    fireEvent.click(await screen.findByText('通过验证码'));
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(screen.getByText('验证码过期'));
    expect(submit).toBeDisabled();
    fireEvent.click(screen.getByText('重新验证'));
    fireEvent.click(await screen.findByText('通过验证码'));
    fireEvent.click(submit);
    await screen.findByText('验证未通过，请重试。');
    expect(submit).toBeDisabled();
    fireEvent.click(screen.getByText('切换到 hCaptcha'));
    fireEvent.click(await screen.findByText('hcaptcha-site'));
    fireEvent.click(submit);
    await screen.findByText('offline');
    expect(screen.getByText('继续')).toBeDisabled();
    expect(await screen.findByText('hcaptcha-site')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('offers a retry alone without fallback credentials', async () => {
    jest.replaceProperty(env, 'NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY', undefined);
    render(<LoginDialog open onClose={jest.fn()} isMobile />);
    fireEvent.click(await screen.findByText('加载失败'));
    expect(screen.queryByText('切换到 hCaptcha')).not.toBeInTheDocument();
    expect(screen.getByText('重新验证')).toBeEnabled();
  });

  it('offers recovery after a silent stall without interrupting the original challenge', async () => {
    jest.useFakeTimers();
    try {
      render(<LoginDialog open onClose={jest.fn()} isMobile />);
      const original = await screen.findByText('通过验证码');
      act(() => {
        jest.advanceTimersByTime(12000);
      });
      expect(screen.getByText('切换到 hCaptcha')).toBeEnabled();
      expect(screen.getByText('通过验证码')).toBe(original);
      fireEvent.click(original);
      expect(screen.queryByText('重新验证')).not.toBeInTheDocument();
      expect(screen.queryByText('切换到 hCaptcha')).not.toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  it('allows another username check after proof expiry with CAPTCHA disabled', async () => {
    jest.replaceProperty(env, 'NEXT_PUBLIC_CAPTCHA_PROVIDER', undefined);
    jest
      .mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: 'exists_with_password', captchaProof: 'old' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Captcha verification failed' }),
      } as Response);
    render(<LoginDialog open onClose={jest.fn()} isMobile />);
    fireEvent.change(screen.getByLabelText('用户名'), { target: { value: 'tester' } });
    await waitFor(() => expect(screen.getByText('继续')).toBeEnabled());
    fireEvent.click(screen.getByText('继续'));
    fireEvent.change(await screen.findByLabelText('密码'), { target: { value: strongPassword } });
    fireEvent.click(screen.getByText('继续'));
    expect(await screen.findByLabelText('用户名')).toHaveValue('tester');
    expect(screen.getByText('继续')).toBeEnabled();
    fireEvent.click(screen.getByText('继续'));
    await screen.findByText('创建账户');
  });

  it('clears registration fields when the username changes after proof expiry', async () => {
    render(<LoginDialog open onClose={jest.fn()} isMobile />);
    await enterRegistration();
    fireEvent.change(screen.getByLabelText('昵称'), { target: { value: '昵称' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: strongPassword } });
    fireEvent.change(screen.getByLabelText('确认密码'), { target: { value: strongPassword } });
    await screen.findByRole('meter');
    jest.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Captcha verification failed' }),
    } as Response);
    fireEvent.click(screen.getByText('继续'));
    expect(await screen.findByLabelText('用户名')).toHaveValue('tester');
    fireEvent.change(screen.getByLabelText('用户名'), { target: { value: 'different' } });
    fireEvent.click(screen.getByText('重新验证'));
    expect(screen.getByRole('group', { name: '人机验证' })).toHaveFocus();
    fireEvent.click(await screen.findByText('通过验证码'));
    fireEvent.click(screen.getByText('继续'));
    await screen.findByText('创建账户');
    for (const field of ['昵称', '密码', '确认密码'])
      expect(screen.getByLabelText(field)).toHaveValue('');
  });

  it('keeps strength feedback separate from live confirmation errors', async () => {
    render(<LoginDialog open onClose={jest.fn()} isMobile={false} />);
    await enterRegistration();
    const password = screen.getByLabelText('密码');
    const confirmation = screen.getByLabelText('确认密码');
    fireEvent.change(password, { target: { value: strongPassword } });
    const meter = await screen.findByRole('meter', { name: '密码强度' });
    expect(meter).toHaveAttribute('aria-valuetext', '很强');
    expect(password).toHaveAccessibleDescription('密码强度很强');
    expect(confirmation).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText('两次输入的密码不一致。')).not.toBeInTheDocument();

    fireEvent.change(confirmation, { target: { value: 'different' } });
    expect(confirmation).toBeInvalid();
    expect(confirmation).toHaveAccessibleDescription('两次输入的密码不一致。');
    expect(password).not.toHaveAttribute('aria-invalid');
    expect(password).toHaveAccessibleDescription('密码强度很强');
    expect(meter).toHaveAttribute('aria-valuetext', '很强');
    expect(screen.getByRole('button', { name: '继续' })).toBeDisabled();

    fireEvent.change(confirmation, { target: { value: '' } });
    expect(confirmation).not.toHaveAttribute('aria-invalid');
    expect(confirmation).not.toHaveAttribute('aria-describedby');
    fireEvent.change(confirmation, { target: { value: strongPassword } });
    expect(confirmation).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('button', { name: '继续' })).toBeEnabled();

    fireEvent.change(password, { target: { value: `${strongPassword}!` } });
    expect(confirmation).toBeInvalid();
    expect(confirmation).toHaveAccessibleDescription('两次输入的密码不一致。');
    await screen.findByRole('meter');
  });

  it('associates weak-password feedback with the password even when confirmation matches', async () => {
    render(<LoginDialog open onClose={jest.fn()} isMobile={false} />);
    await enterRegistration();
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'abc' } });
    fireEvent.change(screen.getByLabelText('确认密码'), { target: { value: 'abc' } });
    expect(await screen.findByRole('meter')).toHaveAttribute('aria-valuetext', '弱');
    expect(screen.getByLabelText('密码')).toBeInvalid();
    expect(screen.getByLabelText('密码')).toHaveAccessibleDescription(
      '密码过短，至少需要 6 个字符'
    );
    expect(screen.getByLabelText('确认密码')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('button', { name: '继续' })).toBeDisabled();
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('clears required-field feedback as values are corrected and resets it on reopen', async () => {
    const view = render(<LoginDialog open onClose={jest.fn()} isMobile={false} />);
    await enterRegistration();
    fireEvent.click(screen.getByRole('button', { name: '继续' }));
    expect(screen.getByLabelText('昵称')).toHaveAccessibleDescription('昵称不能为空。');
    expect(screen.getByLabelText('密码')).toHaveAccessibleDescription('密码不能为空。');
    expect(screen.getByLabelText('确认密码')).toHaveAccessibleDescription('请再次输入密码。');
    for (const label of ['昵称', '密码', '确认密码']) {
      expect(screen.getByLabelText(label)).toBeInvalid();
    }
    expect(global.fetch).toHaveBeenCalledTimes(1);

    fireEvent.change(screen.getByLabelText('昵称'), { target: { value: '昵称' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: strongPassword } });
    fireEvent.change(screen.getByLabelText('确认密码'), { target: { value: strongPassword } });
    await screen.findByRole('meter');
    for (const label of ['昵称', '密码', '确认密码']) {
      expect(screen.getByLabelText(label)).not.toHaveAttribute('aria-invalid');
    }
    expect(screen.queryByText('昵称不能为空。')).not.toBeInTheDocument();
    expect(screen.queryByText('密码不能为空。')).not.toBeInTheDocument();
    expect(screen.queryByText('请再次输入密码。')).not.toBeInTheDocument();

    view.rerender(<LoginDialog open={false} onClose={jest.fn()} isMobile={false} />);
    view.rerender(<LoginDialog open onClose={jest.fn()} isMobile={false} />);
    await enterRegistration();
    for (const label of ['昵称', '密码', '确认密码']) {
      expect(screen.getByLabelText(label)).toHaveValue('');
      expect(screen.getByLabelText(label)).not.toHaveAttribute('aria-invalid');
    }
  });

  it('announces submission failures and clears them when registration values change', async () => {
    render(<LoginDialog open onClose={jest.fn()} isMobile={false} />);
    await enterRegistration();
    fireEvent.change(screen.getByLabelText('昵称'), { target: { value: '昵称' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: strongPassword } });
    fireEvent.change(screen.getByLabelText('确认密码'), { target: { value: strongPassword } });
    await screen.findByRole('meter');
    let resolveRegistration!: () => void;
    jest.mocked(global.fetch).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRegistration = () =>
            resolve({
              ok: false,
              json: async () => ({ error: '昵称已被占用。' }),
            } as Response);
        })
    );
    fireEvent.click(screen.getByRole('button', { name: '继续' }));
    expect(global.fetch).toHaveBeenLastCalledWith('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'tester',
        nickname: '昵称',
        password: strongPassword,
        captchaToken: 'captcha-proof',
      }),
    });
    expect(screen.getByRole('button', { name: '继续' })).toBeDisabled();
    await act(async () => {
      resolveRegistration();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('昵称已被占用。');
    expect(screen.getByRole('button', { name: '继续' })).toBeEnabled();
    fireEvent.change(screen.getByLabelText('昵称'), { target: { value: '新昵称' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows pending strength for the current password and ignores a stale result', async () => {
    render(<LoginDialog open onClose={jest.fn()} isMobile={false} />);
    await enterRegistration();
    let resolveOldStrength!: (strength: passwordUtils.PasswordStrength) => void;
    jest.mocked(passwordUtils.checkLocalPasswordStrength).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOldStrength = resolve;
        })
    );
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: strongPassword } });
    expect(screen.getByLabelText('密码')).toHaveAccessibleDescription('正在检查密码强度…');
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '继续' })).toBeDisabled();

    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'abc' } });
    expect(await screen.findByRole('meter')).toHaveAttribute('aria-valuetext', '弱');
    await act(async () => {
      resolveOldStrength({ strength: 4, reason: '密码强度很强' });
    });
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '弱');
    expect(screen.getByLabelText('密码')).toHaveAccessibleDescription(
      '密码过短，至少需要 6 个字符'
    );
  });

  it('uses controlled dismissal and clears state before reopening', async () => {
    const onClose = jest.fn();
    const { rerender } = render(<LoginDialog open onClose={onClose} isMobile={false} />);

    const usernameInput = screen.getByRole('textbox');
    fireEvent.change(usernameInput, { target: { value: 'tester' } });
    await waitFor(() => {
      expect(mockConvertToPinyin).toHaveBeenCalledWith('tester');
    });

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<LoginDialog open={false} onClose={onClose} isMobile={false} />);
    expect(screen.queryByRole('dialog', { name: '登录或注册' })).not.toBeInTheDocument();

    rerender(<LoginDialog open onClose={onClose} isMobile />);
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.getByRole('dialog', { name: '登录或注册' })).toHaveClass(
      'inset-0',
      'h-dvh',
      'w-full',
      'rounded-none'
    );
  });
});
