import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';

import ArticleForm from './ArticleForm';

jest.mock('@/context/ToastContext', () => ({
  useToast: () => ({ error: jest.fn() }),
}));
jest.mock('@/env', () => ({ env: { NEXT_PUBLIC_DISABLE_WIKITEXT_EDITOR: '0' } }));
jest.mock('@/components/ui/RichTextEditor/ImagePickerModal', () => () => null);
jest.mock('@/components/ui/RichTextEditor/LinkDialog', () => () => null);
jest.mock('@/components/ui/CharacterSelector', () => ({ ArticleCharacterSelector: () => null }));

function DraftForm({ initialContent }: { initialContent: string }) {
  const [content, setContent] = useState(initialContent);
  return (
    <ArticleForm
      characterOptions={[]}
      title='攻略'
      onTitleChange={jest.fn()}
      category=''
      onCategoryChange={jest.fn()}
      content={content}
      onContentChange={setContent}
      categories={[]}
      isLoadingCategories={false}
      isSubmitting={false}
      onSave={jest.fn()}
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
