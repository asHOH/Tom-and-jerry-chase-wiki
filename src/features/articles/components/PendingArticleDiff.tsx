'use client';

import { useMemo, useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import RichTextDisplay from '@/components/ui/RichTextDisplay';
import { ChevronDownIcon, ChevronUpIcon } from '@/components/icons/CommonIcons';

import {
  collapseArticleDiffRows,
  createArticleDiff,
  type ArticleDiffRow,
} from '../utils/articleDiff';
import DiffSegments from './ArticleDiffSegments';

function ComparisonRow({ row }: { row: ArticleDiffRow }) {
  if (row.kind === 'context') {
    return <div className='text-muted-foreground py-2 pr-3 pl-9'>{row.oldText}</div>;
  }

  return (
    <>
      {row.oldText !== null && (
        <div className='flex bg-red-50 py-2 pr-3 dark:bg-red-950/40'>
          <span
            className='w-9 shrink-0 text-center font-bold text-red-800 dark:text-red-300'
            aria-label='删除'
          >
            −
          </span>
          <div className='min-w-0'>
            <DiffSegments segments={row.oldSegments} side='old' />
          </div>
        </div>
      )}
      {row.newText !== null && (
        <div className='flex bg-emerald-50 py-2 pr-3 dark:bg-emerald-950/40'>
          <span
            className='w-9 shrink-0 text-center font-bold text-emerald-800 dark:text-emerald-300'
            aria-label='新增'
          >
            +
          </span>
          <div className='min-w-0'>
            <DiffSegments segments={row.newSegments} side='new' />
          </div>
        </div>
      )}
    </>
  );
}

type ComparisonProps = { published: string; pending: string };

function ComparisonBody({ published, pending }: ComparisonProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const diff = useMemo(() => createArticleDiff(published, pending), [published, pending]);

  if (diff.identical) {
    return (
      <p className='text-muted-foreground p-3 text-sm'>
        正文没有可见文字变化。请预览内容，核对格式、链接和图片。
      </p>
    );
  }

  return (
    <div className='text-sm leading-6 wrap-anywhere whitespace-pre-wrap'>
      {diff.simplified && <p className='p-3'>改动较多，已简化对比。</p>}
      {collapseArticleDiffRows(diff.rows, expanded, 1).map((item) =>
        item.type === 'gap' ? (
          <Button
            key={item.id}
            variant='ghost'
            size='sm'
            fullWidth
            onClick={() => setExpanded((current) => new Set(current).add(item.id))}
          >
            展开 {item.hiddenCount} 行未更改内容
          </Button>
        ) : (
          <ComparisonRow key={item.rowIndex} row={item.row} />
        )
      )}
    </div>
  );
}

export default function PendingArticleDiff({ published, pending }: ComparisonProps) {
  const [open, setOpen] = useState(true);
  const Chevron = open ? ChevronUpIcon : ChevronDownIcon;

  return (
    <Card bordered className='overflow-hidden p-0'>
      <div className='bg-background/60 flex items-center justify-between gap-2 px-3 py-2'>
        {open ? (
          <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium'>
            <span className='text-red-800 dark:text-red-300'>− 当前发布版</span>
            <span className='text-emerald-800 dark:text-emerald-300'>+ 待审核版</span>
            <span className='text-muted-foreground'>仅对比正文可见文字</span>
          </div>
        ) : (
          <span className='text-muted-foreground text-sm'>待审核正文</span>
        )}
        <Button
          size='sm'
          variant='secondary'
          className='shrink-0'
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          trailingIcon={<Chevron className='size-4' aria-hidden='true' />}
        >
          {open ? '收起差异' : '查看差异'}
        </Button>
      </div>
      {open ? (
        <ComparisonBody published={published} pending={pending} />
      ) : (
        <div className='px-3 py-2'>
          <RichTextDisplay content={pending} preview />
        </div>
      )}
    </Card>
  );
}
