import { fireEvent, render, screen } from '@testing-library/react';

import * as dialogs from '@/components/ui/dialogs';

import BlockManagement from './BlockManagement';

jest.mock('@/components/ui/dialogs', () => ({
  confirmDialog: jest.fn(),
  promptDialog: jest.fn(),
  alertDialog: jest.fn(),
}));

const originalFetch = global.fetch;
const accountBlock = {
  id: 'block-1',
  targetType: 'account',
  targetUserId: 'user-1',
  targetNickname: 'Alice',
  targetCidr: null,
  reason: '重复骚扰',
  expiresAt: null,
  revokedAt: null,
  isAutoblock: false,
  autoblockEnabled: false,
  hardBlock: false,
  active: true,
  restrictions: [{ action: 'edit' as const, resourceType: null, resourceId: null }],
};

afterEach(() => {
  jest.restoreAllMocks();
  global.fetch = originalFetch;
});

it('offers a retry for failed pickers and keeps unrelated block actions available', () => {
  const mutateBlocks = jest.fn();
  render(
    <BlockManagement
      blocks={[]}
      logs={[]}
      users={null}
      resourceOptions={{ articles: null, categories: [] }}
      canManage
      mutateBlocks={mutateBlocks}
    />
  );
  const save = screen.getByRole('button', { name: '创建封禁' });
  expect(screen.getByRole('status')).toHaveTextContent('账号列表加载失败');
  expect(screen.getByDisplayValue('选择账号')).toBeDisabled();
  expect(save).toBeDisabled();
  expect(screen.getByText('封禁历史')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '重试' }));
  expect(mutateBlocks).toHaveBeenCalledTimes(1);
  fireEvent.change(screen.getByDisplayValue('账号'), { target: { value: 'ip' } });
  expect(save).toBeEnabled();
  fireEvent.change(screen.getByDisplayValue('站点级'), { target: { value: 'partial' } });
  expect(screen.getByRole('status')).toHaveTextContent('资源列表加载失败');
  expect(screen.getByDisplayValue('选择资源')).toBeDisabled();
  expect(save).toBeDisabled();
  fireEvent.change(screen.getByDisplayValue('articles'), { target: { value: 'categories' } });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByDisplayValue('选择资源')).toBeEnabled();
});

it('can still edit an existing account block by ID when the account list failed', () => {
  render(
    <BlockManagement
      blocks={[accountBlock]}
      logs={[]}
      users={null}
      resourceOptions={{}}
      canManage
      mutateBlocks={jest.fn()}
    />
  );
  fireEvent.click(screen.getByRole('button', { name: '修改' }));
  expect(screen.getByDisplayValue('Alice')).toBeDisabled();
  expect(screen.getByRole('button', { name: '保存修改' })).toBeEnabled();
  expect(screen.queryByText(/账号列表加载失败/)).not.toBeInTheDocument();
});

it('announces validation and request failures, then replaces them with successful block feedback', async () => {
  const fetchMock = jest
    .fn()
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValueOnce({ ok: false, json: async () => ({ error: '保存被拒绝' }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true }) });
  global.fetch = fetchMock;
  const mutateBlocks = jest.fn();

  render(
    <BlockManagement
      blocks={[]}
      logs={[]}
      users={[{ id: '00000000-0000-4000-8000-000000000001', nickname: 'Alice' }]}
      resourceOptions={{}}
      canManage
      mutateBlocks={mutateBlocks}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: '创建封禁' }));
  expect(screen.getByRole('alert')).toHaveTextContent('请填写理由并至少选择一项限制。');
  expect(fetchMock).not.toHaveBeenCalled();

  fireEvent.change(screen.getByDisplayValue('选择账号'), {
    target: { value: '00000000-0000-4000-8000-000000000001' },
  });
  fireEvent.change(screen.getByPlaceholderText('封禁理由'), { target: { value: '重复骚扰' } });
  fireEvent.click(screen.getByRole('button', { name: '创建封禁' }));
  expect(await screen.findByText('保存封禁失败，请检查网络连接后重试。')).toHaveAttribute(
    'role',
    'alert'
  );
  expect(screen.getByPlaceholderText('封禁理由')).toHaveValue('重复骚扰');
  expect(screen.getByDisplayValue('Alice')).toHaveValue('00000000-0000-4000-8000-000000000001');
  expect(mutateBlocks).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: '创建封禁' }));
  expect(await screen.findByText('保存被拒绝')).toHaveAttribute('role', 'alert');
  expect(mutateBlocks).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: '创建封禁' }));
  expect(await screen.findByRole('status')).toHaveTextContent('封禁已创建');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(mutateBlocks).toHaveBeenCalledTimes(1);
});

it('announces an unblock network failure and allows a successful retry', async () => {
  jest.mocked(dialogs.promptDialog).mockResolvedValue('误封');
  global.fetch = jest
    .fn()
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValueOnce({ ok: true });
  const mutateBlocks = jest.fn();
  render(
    <BlockManagement
      blocks={[accountBlock]}
      logs={[]}
      users={[]}
      resourceOptions={{}}
      canManage
      mutateBlocks={mutateBlocks}
    />
  );
  fireEvent.click(screen.getByRole('button', { name: '解除' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    '解除封禁失败，请检查网络连接后重试。'
  );
  expect(mutateBlocks).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: '解除' }));
  expect(await screen.findByRole('status')).toHaveTextContent('封禁已解除');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(mutateBlocks).toHaveBeenCalledTimes(1);
});
