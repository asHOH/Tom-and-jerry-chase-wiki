'use client';

import { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';

import { storage, StorageKey } from '@/lib/localStorage';
import { sanitizeNoticeHTML } from '@/lib/notices/sanitize';
import type { PublicNotice } from '@/lib/notices/types';
import Button from '@/components/ui/Button';
import { renderRichTextContent } from '@/components/ui/RichTextContent';

export const HOMEPAGE_NOTICES_REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const fetcher = async (url: string): Promise<{ notices: PublicNotice[] }> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to load notices');
  return response.json();
};

const dismissalId = (notice: PublicNotice) => `${notice.id}:${notice.startsAt}`;

const RichNoticeContent = ({ html }: { html: string }) => (
  <div className='prose prose-sm dark:prose-invert prose-headings:mt-4 prose-headings:mb-2 prose-p:my-2 prose-a:text-blue-700 dark:prose-a:text-blue-300 max-w-none'>
    {renderRichTextContent(sanitizeNoticeHTML(html))}
  </div>
);

export default function HomepageNotices() {
  const { data } = useSWR<{ notices: PublicNotice[] }>('/api/notices/', fetcher, {
    refreshInterval: HOMEPAGE_NOTICES_REFRESH_INTERVAL_MS,
    revalidateOnFocus: true,
  });
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [hasLoadedDismissals, setHasLoadedDismissals] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const stored = storage.getJson<unknown>(StorageKey.HomepageDismissedNotices);
    if (Array.isArray(stored)) {
      setDismissed(new Set(stored.filter((value): value is string => typeof value === 'string')));
    }
    setHasLoadedDismissals(true);
  }, []);

  const visibleNotices = useMemo(
    () => (data?.notices ?? []).filter((notice) => !dismissed.has(dismissalId(notice))),
    [data?.notices, dismissed]
  );

  if (!hasLoadedDismissals || visibleNotices.length === 0) return null;

  const [current, ...previous] = visibleNotices;
  if (!current) return null;

  const dismiss = (notice: PublicNotice) => {
    const next = new Set(dismissed).add(dismissalId(notice));
    setDismissed(next);
    if (!storage.setJson(StorageKey.HomepageDismissedNotices, [...next])) {
      console.warn('Failed to save dismissed homepage notices.');
    }
  };

  return (
    <section
      aria-label='站点公告'
      className='overflow-hidden rounded-xl border border-blue-200 bg-blue-50/80 shadow-sm dark:border-blue-900/70 dark:bg-blue-950/30'
    >
      <article className='px-4 py-3 sm:px-5'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1'>
            <p className='text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-300'>
              站点公告
            </p>
            <h2 className='truncate text-sm font-bold text-slate-900 sm:text-base dark:text-white'>
              {current.title}
            </h2>
          </div>
          <div className='flex shrink-0 items-center gap-1'>
            <Button
              variant='unstyled'
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls='homepage-notice-content'
              className='focus:ring-focus rounded-md px-2 py-1 text-sm text-blue-700 hover:bg-blue-100 focus:ring-2 focus:outline-none dark:text-blue-200 dark:hover:bg-blue-900/50'
            >
              {expanded ? '收起' : '展开'}
            </Button>
            <Button
              variant='unstyled'
              onClick={() => dismiss(current)}
              className='focus:ring-focus shrink-0 rounded-md px-2 py-1 text-sm text-blue-700 hover:bg-blue-100 focus:ring-2 focus:outline-none dark:text-blue-200 dark:hover:bg-blue-900/50'
              aria-label={`关闭公告：${current.title}`}
            >
              关闭
            </Button>
          </div>
        </div>
        {expanded && (
          <div id='homepage-notice-content'>
            <RichNoticeContent html={current.contentHtml} />
          </div>
        )}
      </article>

      {expanded && previous.length > 0 && (
        <details className='group border-t border-blue-200 dark:border-blue-900/70'>
          <summary className='cursor-pointer px-4 py-3 text-sm font-medium text-blue-700 hover:bg-blue-100/70 focus:outline-none sm:px-5 dark:text-blue-200 dark:hover:bg-blue-900/30'>
            查看其他展示中的公告（{previous.length}）
          </summary>
          <div className='divide-y divide-blue-200 border-t border-blue-200 dark:divide-blue-900/70 dark:border-blue-900/70'>
            {previous.map((notice) => (
              <article
                key={dismissalId(notice)}
                className='bg-white/40 p-4 sm:p-5 dark:bg-slate-950/10'
              >
                <div className='flex items-start justify-between gap-4'>
                  <h3 className='font-semibold text-slate-900 dark:text-white'>{notice.title}</h3>
                  <Button
                    variant='unstyled'
                    onClick={() => dismiss(notice)}
                    className='focus:ring-focus shrink-0 rounded-md px-2 py-1 text-sm text-blue-700 hover:bg-blue-100 focus:ring-2 focus:outline-none dark:text-blue-200 dark:hover:bg-blue-900/50'
                    aria-label={`关闭公告：${notice.title}`}
                  >
                    关闭
                  </Button>
                </div>
                <RichNoticeContent html={notice.contentHtml} />
              </article>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
