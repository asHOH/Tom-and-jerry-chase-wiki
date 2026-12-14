import type { ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import useSWR from 'swr';

import { ARTICLE_CACHE_REFRESH_WARNING } from '@/constants/articles';
import * as dialogs from '@/components/ui/dialogs';

import PendingClient from './PendingClient';

jest.mock('@/components/ui/dialogs', () => ({
  confirmDialog: jest.fn(),
  promptDialog: jest.fn(),
  alertDialog: jest.fn(),
}));

jest.mock('swr', () => ({
  __esModule: true,
  default: jest.fn(),
  useSWRConfig: () => ({ mutate: mockRefreshRelated }),
}));
jest.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mockRefresh }) }));
jest.mock('@/lib/auth/PermissionProvider', () => ({
  usePermissions: () => ({ has: () => true }),
}));
jest.mock('@/components/Link', () => ({
  __esModule: true,
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
jest.mock('@/components/ui/RichTextDisplay', () => ({
  __esModule: true,
  default: () => <div>文章内容</div>,
}));

const mutate = jest.fn();
const mockRefreshRelated = jest.fn();
const mockRefresh = jest.fn();
const originalFetch = global.fetch;

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.mocked(dialogs.alertDialog).mockResolvedValue(undefined);
  jest.spyOn(toast, 'success').mockReturnValue('toast');
  global.fetch = jest.fn();
  mutate.mockReset().mockResolvedValue(undefined);
  jest.mocked(useSWR).mockReturnValue({
    data: {
      submissions: [
        {
          id: 'v',
          version_id: 'v',
          article_id: 'a',
          article_title: '文章',
          editor_id: 'editor',
          editor_nickname: '编辑',
          status: 'pending',
          content: '<p>约好在餐厅集合。</p><p>保持联络。</p>',
          created_at: '2026-09-19T00:00:00Z',
        },
      ],
      count: 1,
      published: { a: { id: 'old', content: '<p>约好在厨房集合。</p><p>保持联络。</p>' } },
    },
    error: undefined,
    isLoading: false,
    isValidating: false,
    mutate,
  });
});

afterEach(() => {
  global.fetch = originalFetch;
});

it('shows the comparison by default and lets moderators collapse and reopen it', () => {
  const { container } = render(<PendingClient />);
  const toggle = screen.getByRole('button', { name: '收起差异' });
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(container.querySelector('del')).toHaveTextContent('厨房');
  expect(container.querySelector('ins')).toHaveTextContent('餐厅');
  expect(screen.getByText('保持联络。')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '批准' })).toBeEnabled();
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(container.querySelector('del')).toBeNull();
  expect(screen.getByText('文章内容')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '查看差异' }));
  expect(container.querySelector('ins')).toHaveTextContent('餐厅');
  expect(fetch).not.toHaveBeenCalled();
});

it('keeps the preview for new, unavailable and rejected submissions', () => {
  const submissions = ['new', 'unavailable', 'rejected'].map((id) => ({
    article_id: id,
    version_id: id,
    article_title: id,
    status: id === 'rejected' ? 'rejected' : 'pending',
    created_at: '2026-09-19T00:00:00Z',
    content: '<p>内容</p>',
  }));
  jest.mocked(useSWR).mockReturnValue({
    data: {
      submissions,
      count: 3,
      published: { new: null, rejected: { id: 'old', content: '原文' } },
    },
    error: undefined,
    isLoading: false,
    isValidating: false,
    mutate,
  });
  render(<PendingClient />);
  expect(screen.getByText('暂无已发布版本')).toBeInTheDocument();
  expect(screen.getByText('暂时无法对比，请刷新列表重试')).toBeInTheDocument();
  expect(screen.getAllByText('文章内容')).toHaveLength(3);
  expect(screen.queryByRole('button', { name: /查看差异|收起差异/ })).not.toBeInTheDocument();
});

it('reports approved plus failed thanks, still refreshing the queue without repeating moderation', async () => {
  jest
    .mocked(fetch)
    .mockResolvedValueOnce({ ok: true, json: async () => ({}) } as Response)
    .mockRejectedValueOnce(new Error('network unavailable'));
  render(<PendingClient />);
  fireEvent.click(screen.getByRole('button', { name: '批准并感谢' }));
  fireEvent.click(screen.getByRole('button', { name: '批准并发送感谢' }));
  await waitFor(() =>
    expect(dialogs.alertDialog).toHaveBeenCalledWith(
      expect.stringContaining('已成功批准此提交\n感谢发送失败: network unavailable')
    )
  );
  expect(mutate).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(
    jest.mocked(fetch).mock.calls.filter(([url]) => String(url).includes('/api/moderation/'))
  ).toHaveLength(1);
});

it('retains approval and cache warnings when refreshing the queue fails', async () => {
  jest.mocked(fetch).mockResolvedValueOnce({
    ok: true,
    json: async () => ({ warning: 'cache_refresh_failed' }),
  } as Response);
  mutate.mockRejectedValueOnce(new Error('refresh unavailable'));
  render(<PendingClient />);
  fireEvent.click(screen.getByRole('button', { name: '批准' }));
  await waitFor(() =>
    expect(dialogs.alertDialog).toHaveBeenCalledWith(
      `已成功批准此提交\n${ARTICLE_CACHE_REFRESH_WARNING}\n审核列表刷新失败，请刷新页面查看最新状态，无需重复审核。`
    )
  );
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('consumes the committed status and refreshes related history, edit data, previews and router data', async () => {
  jest.mocked(dialogs.promptDialog).mockResolvedValue('请补充来源');
  jest.mocked(fetch).mockResolvedValueOnce({
    ok: true,
    json: async () => ({ article_id: 'a', version_id: 'v', status: 'rejected' }),
  } as Response);
  render(<PendingClient />);
  fireEvent.click(screen.getByRole('button', { name: '拒绝' }));
  await waitFor(() => expect(toast.success).toHaveBeenCalledWith('已成功拒绝此提交'));
  const filter = mockRefreshRelated.mock.calls[0]![0] as (key: unknown) => boolean;
  expect(filter('/api/articles/a/history')).toBe(true);
  expect(filter('/api/articles/a/info')).toBe(true);
  expect(filter('/api/articles/preview?token=t')).toBe(true);
  expect(filter('/api/articles/b/history')).toBe(false);
  expect(filter('/api/categories')).toBe(false);
  expect(mockRefresh).toHaveBeenCalledTimes(1);
  expect(mutate).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('keeps the successful outcome if related article refresh fails', async () => {
  jest.mocked(fetch).mockResolvedValueOnce({
    ok: true,
    json: async () => ({ status: 'approved', article_id: 'a' }),
  } as Response);
  mockRefreshRelated.mockRejectedValueOnce(new Error('unavailable'));
  render(<PendingClient />);
  fireEvent.click(screen.getByRole('button', { name: '批准' }));
  await waitFor(() =>
    expect(dialogs.alertDialog).toHaveBeenCalledWith(
      expect.stringContaining('已成功批准此提交\n操作已成功，但页面数据刷新失败')
    )
  );
  expect(mutate).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledTimes(1);
});
