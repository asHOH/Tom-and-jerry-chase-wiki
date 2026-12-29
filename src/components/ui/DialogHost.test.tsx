import { act, fireEvent, render, screen } from '@testing-library/react';

import { DialogHost } from './DialogHost';
import { alertDialog, confirmDialog, promptDialog } from './dialogs';

it('keeps destructive labels and styling through confirmation and reason prompts only', async () => {
  render(<DialogHost />);
  let confirmation!: Promise<boolean>;
  let reason!: Promise<string | null>;
  let ordinary!: Promise<boolean>;
  act(() => {
    confirmation = confirmDialog('确认删除？', { dangerLabel: '删除全部草稿' });
    reason = promptDialog('拒绝原因', '', { dangerLabel: '拒绝改动' });
    ordinary = confirmDialog('确认保存？');
  });

  const remove = screen.getByRole('button', { name: '删除全部草稿' });
  expect(remove).toHaveClass('bg-action-danger');
  fireEvent.click(remove);
  await expect(confirmation).resolves.toBe(true);
  const reject = screen.getByRole('button', { name: '拒绝改动' });
  expect(reject).toHaveClass('bg-action-danger');
  fireEvent.change(screen.getByLabelText('拒绝原因'), { target: { value: '缺少来源' } });
  fireEvent.click(reject);
  await expect(reason).resolves.toBe('缺少来源');

  expect(screen.getByRole('button', { name: '确定' })).toHaveClass('bg-action-primary');
  fireEvent.click(screen.getByRole('button', { name: '取消' }));
  await expect(ordinary).resolves.toBe(false);
});

it('queues confirmation and prompt requests and preserves their distinct results', async () => {
  render(<DialogHost />);
  let confirmation!: Promise<boolean>;
  let prompt!: Promise<string | null>;
  act(() => {
    confirmation = confirmDialog('确定删除？');
    prompt = promptDialog('请输入理由', '默认理由');
  });
  expect(screen.getByRole('alertdialog')).toHaveTextContent('确定删除？');
  expect(screen.getByRole('alertdialog')).toHaveClass('p-6');
  expect(screen.queryByLabelText('请输入理由')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '取消' }));
  await expect(confirmation).resolves.toBe(false);
  const input = screen.getByLabelText('请输入理由');
  expect(screen.getByRole('dialog')).toHaveClass('p-6');
  expect(input).toHaveValue('默认理由');
  fireEvent.change(input, { target: { value: '新的理由' } });
  fireEvent.click(screen.getByRole('button', { name: '确定' }));
  await expect(prompt).resolves.toBe('新的理由');
});

it('returns null for a cancelled prompt and retains selectable multiline copy text', async () => {
  render(<DialogHost />);
  let prompt!: Promise<string | null>;
  act(() => {
    prompt = promptDialog('复制以下内容：', '第一行\n第二行', { selectText: true });
  });
  const input = screen.getByLabelText('复制以下内容：') as HTMLTextAreaElement;
  expect(input).toHaveValue('第一行\n第二行');
  expect(input.selectionStart).toBe(0);
  expect(input.selectionEnd).toBe(input.value.length);
  fireEvent.keyDown(document, { key: 'Escape' });
  await expect(prompt).resolves.toBeNull();
});

it('keeps an acknowledgement open until the user accepts or presses Escape', async () => {
  render(<DialogHost />);
  let acknowledged = false;
  act(() => {
    void alertDialog('刷新失败').then(() => {
      acknowledged = true;
    });
  });
  expect(acknowledged).toBe(false);
  const panel = screen.getByRole('alertdialog');
  expect(panel).toHaveClass('p-6');
  fireEvent.mouseDown(panel.previousElementSibling!);
  expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: '确定' }));
  });
  expect(acknowledged).toBe(true);
});
