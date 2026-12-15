'use client';

import React, { useState } from 'react';

import type { ArticleCharacterOption } from '@/lib/articles/articleCharacterOptions';
import { cn } from '@/lib/design';
import { repairHeadingOrder } from '@/lib/richTextUtils';
import { ARTICLE_EDITOR_PLACEHOLDER } from '@/constants/articles';
import Button from '@/components/ui/Button';
import { ArticleCharacterSelector } from '@/components/ui/CharacterSelector';
import { FormInput, FormSelect } from '@/components/ui/FormControls';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Notice from '@/components/ui/Notice';
import RichTextEditor from '@/components/ui/RichTextEditor';
import ArticleDraftPreview from '@/components/articles/ArticleDraftPreview';
import { ArticleLintNotice, getArticleLintResults } from '@/components/articles/ArticleLintNotice';
import { CheckBadgeIcon, CloseIcon, XCircleSolidIcon } from '@/components/icons/CommonIcons';

export interface CategoryOption {
  id: string;
  name: string;
  requires_character: boolean;
}

interface ArticleFormProps {
  characterOptions: readonly ArticleCharacterOption[];
  title: string;
  onTitleChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  content: string;
  onContentChange: (value: string, origin?: 'sync') => void;
  categories: CategoryOption[];
  isLoadingCategories: boolean;
  isSubmitting: boolean;
  onSave: () => void;
  onCancel: () => void;
  submitLabel: string; // e.g., '提交文章' | '更新文章'
  submittingLabel: string; // e.g., '提交中...' | '更新中...'
  errorMessage?: string | null;
  contentPlaceholder?: string;
  // Character selector props for game strategy articles
  showCharacterSelector?: boolean;
  characterId?: string | null;
  onCharacterChange?: (characterId: string | null) => void;
  // Commit message props
  commitMessage?: string;
  onCommitMessageChange?: (value: string) => void;
  showCommitMessage?: boolean;
  submitNoticeMessage?: string | null;
}

const ArticleForm: React.FC<ArticleFormProps> = ({
  characterOptions,
  title,
  onTitleChange,
  category,
  onCategoryChange,
  content,
  onContentChange,
  categories,
  isLoadingCategories,
  isSubmitting,
  onSave,
  onCancel,
  submitLabel,
  submittingLabel,
  errorMessage,
  contentPlaceholder,
  showCharacterSelector = false,
  characterId,
  onCharacterChange,
  commitMessage = '',
  onCommitMessageChange,
  showCommitMessage = false,
  submitNoticeMessage = null,
}) => {
  const typoPrefix = '修正笔误';
  const typoPrefixWithComma = '修正笔误，';
  const isTypoFixActive = showCommitMessage && commitMessage.trim().startsWith(typoPrefix);
  const lintResults = getArticleLintResults(title, content);
  const hasLintError = lintResults.some((item) => item.severity === 'error');
  const [agreedToLicense, setAgreedToLicense] = useState(false);
  const selectedCategory = categories.find((item) => item.id === category);
  const isSaveDisabled =
    isSubmitting ||
    isLoadingCategories ||
    !title.trim() ||
    !category ||
    !selectedCategory ||
    !content ||
    (showCharacterSelector && !characterId) ||
    (showCommitMessage && !commitMessage.trim()) ||
    hasLintError ||
    !agreedToLicense;

  const toggleTypoFixPrefix = () => {
    if (!onCommitMessageChange) return;
    const current = commitMessage ?? '';
    const trimmed = current.trim();

    if (!trimmed) {
      onCommitMessageChange(typoPrefix);
      return;
    }

    if (trimmed.startsWith(typoPrefix)) {
      // Remove leading "修正笔误" or "修正笔误，" while preserving the rest
      const withoutPrefix = trimmed.startsWith(typoPrefixWithComma)
        ? trimmed.slice(typoPrefixWithComma.length)
        : trimmed.slice(typoPrefix.length);
      onCommitMessageChange(withoutPrefix.trimStart());
      return;
    }

    onCommitMessageChange(`${typoPrefixWithComma}${trimmed}`);
  };

  const handleFixHeadings = () => onContentChange(repairHeadingOrder(content));

  return (
    <div className='mx-auto max-w-4xl md:px-4'>
      {errorMessage && (
        <Notice variant='error' className='mb-6 md:p-4'>
          <div className='flex items-center gap-3'>
            <XCircleSolidIcon className='size-5 text-red-600 dark:text-red-400' />
            <p>{errorMessage}</p>
          </div>
        </Notice>
      )}

      <div className='md:p-8'>
        <form
          onSubmit={(e) => e.preventDefault()}
          onKeyDown={(event) => {
            // The global Backspace shortcut must not discard a draft, including from its preview portal.
            if (event.key === 'Backspace') event.stopPropagation();
          }}
          className='space-y-8'
        >
          <div className='space-y-2'>
            <label
              htmlFor='title'
              className='block text-lg font-semibold text-gray-900 dark:text-gray-100'
            >
              文章标题 <span className='text-red-500'>*</span>
            </label>
            <FormInput
              id='title'
              type='text'
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder='请保证标题清晰准确'
              className='md:px-4'
              disabled={isSubmitting}
            />
          </div>

          <div className='space-y-2'>
            <label
              htmlFor='category'
              className='block text-lg font-semibold text-gray-900 dark:text-gray-100'
            >
              文章分类 <span className='text-red-500'>*</span>
            </label>
            {isLoadingCategories ? (
              <div className='flex items-center gap-2 py-3'>
                <LoadingSpinner size='sm' />
                <span className='text-muted-foreground'>加载分类中...</span>
              </div>
            ) : (
              <FormSelect
                id='category'
                value={category}
                onChange={(e) => onCategoryChange(e.target.value)}
                className='md:px-4'
                disabled={isSubmitting}
              >
                <option value=''>请选择分类</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </FormSelect>
            )}
          </div>

          {/* Character Selector for Game Strategy Articles */}
          {showCharacterSelector && (
            <div className='space-y-2'>
              <label className='block text-lg font-semibold text-gray-900 dark:text-gray-100'>
                关联角色 <span className='text-red-500'>*</span>
              </label>
              <p className='text-muted-foreground text-sm'>角色攻略文章需要选择一个关联角色</p>
              <ArticleCharacterSelector
                characters={characterOptions}
                selectedCharacterId={characterId ?? null}
                onSelect={onCharacterChange ?? (() => {})}
                disabled={isSubmitting}
              />
            </div>
          )}

          <div className='space-y-2'>
            <div className='flex items-center justify-between gap-3'>
              <label className='block text-lg font-semibold text-gray-900 dark:text-gray-100'>
                文章内容 <span className='text-red-500'>*</span>
              </label>
              <ArticleDraftPreview
                title={title}
                categoryName={selectedCategory?.name}
                characterId={showCharacterSelector ? (characterId ?? null) : null}
                content={content}
                disabled={isSubmitting}
              />
            </div>
            <RichTextEditor
              content={content}
              onChange={onContentChange}
              placeholder={contentPlaceholder ?? ARTICLE_EDITOR_PLACEHOLDER}
            />
          </div>

          {/* Lint notices (errors/warnings) */}
          {lintResults.length > 0 && (
            <ArticleLintNotice results={lintResults} onFixHeadings={handleFixHeadings} />
          )}

          {/* Commit Message for Updates */}
          {showCommitMessage && (
            <div className='space-y-2'>
              <div className='flex items-center justify-between gap-3'>
                <div>
                  <label
                    htmlFor='commit-message'
                    className='block text-lg font-semibold text-gray-900 dark:text-gray-100'
                  >
                    提交说明 <span className='text-red-500'>*</span>
                  </label>
                  <p className='text-muted-foreground text-sm'>简要说明本次修改的内容或原因</p>
                </div>

                <Button
                  onClick={toggleTypoFixPrefix}
                  disabled={isSubmitting || !onCommitMessageChange}
                  variant={isTypoFixActive ? 'primary' : 'secondary'}
                  size='sm'
                  className={cn('shrink-0', isSubmitting && 'cursor-not-allowed opacity-70')}
                  aria-pressed={isTypoFixActive}
                >
                  “修正笔误”
                </Button>
              </div>

              <FormInput
                id='commit-message'
                type='text'
                value={commitMessage}
                onChange={(e) => onCommitMessageChange?.(e.target.value)}
                placeholder='如：修正笔误、更新数据、补充说明等'
                className='md:px-4'
                disabled={isSubmitting}
              />
            </div>
          )}

          {submitNoticeMessage && (
            <Notice variant='warning' className='p-3'>
              <p>{submitNoticeMessage}</p>
            </Notice>
          )}

          <div className='mt-4 flex items-start gap-2 py-2'>
            <input
              type='checkbox'
              id='license-agreement'
              checked={agreedToLicense}
              onChange={(e) => setAgreedToLicense(e.target.checked)}
              className='bg-control focus:ring-focus mt-1 shrink-0 rounded border-gray-300 text-blue-600 disabled:opacity-50 dark:border-gray-600'
              disabled={isSubmitting}
            />
            <label
              htmlFor='license-agreement'
              className='cursor-pointer text-sm text-gray-700 select-none dark:text-gray-300'
            >
              提交即表示您同意将修改内容根据{' '}
              <a
                href='https://creativecommons.org/licenses/by/4.0/deed.zh-hans'
                className='text-blue-600 hover:underline dark:text-blue-400'
                target='_blank'
                rel='noopener noreferrer'
                title='Creative Commons Attribution 4.0 International'
              >
                CC BY 4.0 许可协议
              </a>{' '}
              进行授权发布。
            </label>
          </div>

          <div className='border-border flex flex-col gap-4 border-t pt-6 md:flex-row'>
            <Button
              onClick={onSave}
              disabled={isSaveDisabled}
              loading={isSubmitting}
              variant='primary'
              size='lg'
              className='flex-1 shadow-lg transition-transform hover:scale-102 hover:shadow-xl sm:flex-none md:px-8'
              leadingIcon={!isSubmitting ? <CheckBadgeIcon className='size-5' /> : undefined}
            >
              {isSubmitting ? submittingLabel : submitLabel}
            </Button>

            <Button
              onClick={onCancel}
              disabled={isSubmitting}
              variant='secondary'
              size='lg'
              className='flex-1 sm:flex-none'
              leadingIcon={<CloseIcon className='size-5' />}
            >
              取消
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ArticleForm;
