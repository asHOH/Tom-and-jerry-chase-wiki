import { useState } from 'react';

import { BaseDialog } from '@/components/ui/BaseDialog';
import Button from '@/components/ui/Button';
import PageHeader from '@/components/ui/PageHeader';
import RichTextDisplay from '@/components/ui/RichTextDisplay';
import { EyeIcon } from '@/components/icons/CommonIcons';

type ArticleDraftPreviewProps = {
  title: string;
  categoryName: string | undefined;
  characterId: string | null;
  content: string;
  disabled: boolean;
};

export default function ArticleDraftPreview({
  title,
  categoryName,
  characterId,
  content,
  disabled,
}: ArticleDraftPreviewProps) {
  const [open, setOpen] = useState(false);
  const heading = title.trim() || '未命名文章';

  return (
    <>
      <Button
        variant='secondary'
        size='sm'
        leadingIcon={<EyeIcon className='size-4' strokeWidth={1.5} />}
        aria-haspopup='dialog'
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        预览文章
      </Button>
      <BaseDialog open={open} onOpenChange={setOpen} ariaLabel='文章预览' size='4xl'>
        <div className='bg-surface-raised border-border sticky top-0 z-10 flex items-center justify-between gap-3 border-b px-4 py-3 md:px-8'>
          <span className='font-semibold'>文章预览</span>
          <Button variant='secondary' size='sm' onClick={() => setOpen(false)}>
            返回编辑
          </Button>
        </div>
        <article className='space-y-6 p-4 wrap-anywhere md:p-8'>
          <PageHeader
            title={heading}
            titleClassName={heading.length <= 10 ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl'}
          >
            <div className='text-muted-foreground flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm'>
              <span>分类：{categoryName || '未分类'}</span>
              {characterId && <span>关联角色：{characterId}</span>}
            </div>
          </PageHeader>
          {/<a\s/i.test(content) && (
            <p className='text-muted-foreground text-sm'>预览时点击链接不会离开编辑页。</p>
          )}
          <div
            className='article-content overflow-x-auto'
            onClickCapture={(event) => {
              // Keep both internal and external links from discarding the unsaved draft.
              if (event.target instanceof Element && event.target.closest('a'))
                event.preventDefault();
            }}
          >
            {content.trim() ? (
              <RichTextDisplay content={content} />
            ) : (
              <p className='text-muted-foreground text-center'>暂无正文</p>
            )}
          </div>
        </article>
      </BaseDialog>
    </>
  );
}
