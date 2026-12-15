import { useState } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import KeyboardNavigation from '@/components/KeyboardNavigation';

import ArticleForm from './ArticleForm';

jest.mock('@/context/ToastContext', () => ({
  useToast: () => ({ error: jest.fn() }),
}));
jest.mock('@/env', () => ({ env: { NEXT_PUBLIC_DISABLE_WIKITEXT_EDITOR: '0' } }));
jest.mock('@/components/ui/RichTextEditor/ImagePickerModal', () => () => null);
jest.mock('@/components/ui/RichTextEditor/LinkDialog', () => () => null);
jest.mock('@/components/ui/CharacterSelector', () => ({ ArticleCharacterSelector: () => null }));
const mockNavigate = jest.fn();
jest.mock('@/hooks/useNavigation', () => ({ useNavigation: () => ({ navigate: mockNavigate }) }));
jest.mock('@/context/EditModeContext', () => ({ useEditMode: () => ({ isEditMode: false }) }));
jest.mock('next/navigation', () => ({
  usePathname: () => '/articles/new/',
  useRouter: () => ({ back: mockNavigate, push: mockNavigate }),
}));

function DraftForm({
  initialContent,
  editing = false,
  onSave = jest.fn(),
}: {
  initialContent: string;
  editing?: boolean;
  onSave?: () => void;
}) {
  const [content, setContent] = useState(initialContent);
  const [title, setTitle] = useState(editing ? '攻略' : '');
  return (
    <ArticleForm
      characterOptions={[]}
      title={title}
      onTitleChange={setTitle}
      category={editing ? 'strategy' : ''}
      onCategoryChange={jest.fn()}
      content={content}
      onContentChange={setContent}
      categories={[{ id: 'strategy', name: '角色攻略', requires_character: true }]}
      showCharacterSelector={editing}
      characterId={editing ? '汤姆' : null}
      showCommitMessage={editing}
      isLoadingCategories={false}
      isSubmitting={false}
      onSave={onSave}
      onCancel={jest.fn()}
      submitLabel='提交文章'
      submittingLabel='提交中...'
    />
  );
}

it('fixes H2 → H4 in the editor without shortening either heading', async () => {
  const section = '甲'.repeat(16);
  const subsection = '乙'.repeat(69);
  render(<DraftForm initialContent={`<h2>${section}</h2><h4>${subsection}</h4>`} />);
  await screen.findByRole('heading', { level: 4, name: subsection });
  expect(screen.getByText(/标题层级跳级/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '一键修复层级' }));

  expect(await screen.findByRole('heading', { level: 3, name: subsection })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: section })).toBeInTheDocument();
  expect(screen.queryByText(/标题层级跳级/)).not.toBeInTheDocument();
  expect(screen.getAllByText(/标题偏长/)).toHaveLength(2);
});

it('previews the latest incomplete draft and keeps the editing mode and text on return', async () => {
  const onSave = jest.fn();
  render(<DraftForm initialContent='<p>原文</p>' onSave={onSave} />);
  fireEvent.click(await screen.findByRole('button', { name: 'HTML' }));
  const source = screen.getByRole('textbox', { name: 'HTML editor' });
  const html = '<h2>第一节</h2><p><strong>新内容</strong></p>';
  fireEvent.change(source, { target: { value: html } });
  expect(screen.getByRole('button', { name: '提交文章' })).toBeDisabled();
  const trigger = screen.getByRole('button', { name: '预览文章' });
  trigger.focus();
  fireEvent.click(trigger);
  const preview = within(await screen.findByRole('dialog', { name: '文章预览' }));
  expect(preview.getByRole('heading', { name: '未命名文章' })).toBeInTheDocument();
  expect(preview.getByRole('heading', { level: 2, name: '第一节' })).toBeInTheDocument();
  expect(preview.getByText('新内容').tagName).toBe('STRONG');
  fireEvent.click(preview.getByRole('button', { name: '返回编辑' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
  expect(source).toHaveValue(html);

  fireEvent.change(screen.getByLabelText(/文章标题/), { target: { value: '新标题' } });
  fireEvent.change(source, { target: { value: '<p>再次修改</p>' } });
  fireEvent.click(trigger);
  const updated = within(await screen.findByRole('dialog', { name: '文章预览' }));
  expect(updated.getByRole('heading', { name: '新标题' })).toBeInTheDocument();
  expect(updated.getByText('再次修改')).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});

it('shows edit metadata and prevents links and Backspace from leaving the draft', async () => {
  render(
    <>
      <KeyboardNavigation />
      <DraftForm
        editing
        initialContent='<p><a href="/articles/"><strong>文章列表</strong></a></p>'
      />
    </>
  );
  await screen.findByRole('group', { name: '编辑模式' });
  fireEvent.click(screen.getByRole('button', { name: '预览文章' }));
  const panel = await screen.findByRole('dialog', { name: '文章预览' });
  const preview = within(panel);
  expect(preview.getByText('分类：角色攻略')).toBeInTheDocument();
  expect(preview.getByText('关联角色：汤姆')).toBeInTheDocument();
  expect(fireEvent.click(preview.getByText('文章列表'))).toBe(false);
  fireEvent.keyDown(panel, { key: 'Backspace' });
  fireEvent.keyDown(preview.getByRole('button', { name: '返回编辑' }), { key: 'Backspace' });
  expect(mockNavigate).not.toHaveBeenCalled();
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
