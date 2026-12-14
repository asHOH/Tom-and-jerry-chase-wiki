import { fireEvent, render, screen } from '@testing-library/react';

import PendingArticleDiff from './PendingArticleDiff';

it('expands unchanged context around added and removed paragraphs', () => {
  const context = '<p>第一段</p><p>第二段</p><p>第三段</p>';
  const { container } = render(
    <PendingArticleDiff
      published={`<p>删除这一段</p>${context}`}
      pending={`${context}<p>新增这一段</p>`}
    />
  );
  expect(container.querySelector('del')).toHaveTextContent('删除这一段');
  expect(container.querySelector('ins')).toHaveTextContent('新增这一段');
  expect(screen.queryByText('第二段')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '展开 1 行未更改内容' }));
  expect(screen.getByText('第二段')).toBeInTheDocument();
});

it('directs reviewers to the preview for formatting-only edits', () => {
  render(<PendingArticleDiff published='<p>提示</p>' pending='<p><strong>提示</strong></p>' />);
  expect(screen.getByText(/正文没有可见文字变化。请预览内容/)).toBeInTheDocument();
});
