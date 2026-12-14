'use client';

import { useId, useState } from 'react';

import { officialUpdateNotices } from '@/data/officialUpdateNotices';
import { BaseDialog } from '@/components/ui/BaseDialog';
import Button from '@/components/ui/Button';
import { FormSelect } from '@/components/ui/FormControls';
import { InlineExternalLink } from '@/components/ui/InlineExternalLink';
import { CloseIcon } from '@/components/icons/CommonIcons';

const years = Object.keys(officialUpdateNotices)
  .map(Number)
  .sort((a, b) => b - a);

function NoticeMonths({ year }: { year: number }) {
  const months = new Map<number, { day: number; href: string }[]>();
  for (const [date, href] of Object.entries(officialUpdateNotices[year] ?? {})) {
    const [month, day] = date.split('.').map(Number);
    if (!month || !day) continue;
    const notices = months.get(month) ?? [];
    notices.push({ day, href });
    months.set(month, notices);
  }

  return (
    <dl className='divide-border divide-y overflow-y-auto overscroll-contain px-4 pb-2'>
      {Array.from(months)
        .sort(([a], [b]) => b - a)
        .map(([month, notices]) => (
          <div key={month} className='flex items-baseline gap-2 py-1 text-sm'>
            <dt className='w-10 shrink-0 font-semibold'>{month}月</dt>
            <dd className='grid flex-1 grid-cols-5'>
              {notices
                .sort((a, b) => a.day - b.day)
                .map(({ day, href }) => (
                  <InlineExternalLink
                    key={day}
                    href={href}
                    ariaLabel={`${year}年${month}月${day}日官方更新公告（在新标签页打开）`}
                    className='flex min-h-10 items-center justify-center tabular-nums underline-offset-4'
                  >
                    {String(day).padStart(2, '0')}
                  </InlineExternalLink>
                ))}
            </dd>
          </div>
        ))}
    </dl>
  );
}

export default function OfficialUpdateArchive() {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(years[0]!);
  const titleId = useId();

  return (
    <>
      <Button
        variant='unstyled'
        aria-haspopup='dialog'
        onClick={() => setOpen(true)}
        className='focus-visible:ring-focus inline-flex cursor-pointer items-center gap-1 rounded-sm text-sm font-medium text-blue-700 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none dark:text-blue-300'
      >
        历年更新公告
        <span aria-hidden='true'>→</span>
      </Button>
      <BaseDialog
        open={open}
        onOpenChange={setOpen}
        ariaLabelledBy={titleId}
        panelClassName='flex flex-col overflow-hidden'
      >
        <div className='border-border shrink-0 border-b p-4'>
          <div className='flex items-center justify-between gap-2'>
            <h2 id={titleId} className='text-lg font-semibold'>
              官方更新公告
            </h2>
            <Button variant='ghost' size='sm' aria-label='关闭' onClick={() => setOpen(false)}>
              <CloseIcon className='size-5' />
            </Button>
          </div>
          <div className='mt-2 flex flex-wrap items-center gap-3'>
            <FormSelect
              aria-label='公告年份'
              size='sm'
              fullWidth={false}
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
            >
              {years.map((value) => (
                <option key={value} value={value}>
                  {value}年
                </option>
              ))}
            </FormSelect>
            <p className='text-muted-foreground text-sm'>点击日期查看微信原文</p>
          </div>
        </div>
        <NoticeMonths key={year} year={year} />
      </BaseDialog>
    </>
  );
}
