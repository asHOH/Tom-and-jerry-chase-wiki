'use client';

import { useRef, type ReactNode } from 'react';

import { cn } from '@/lib/design';

import ClearFiltersButton from './ClearFiltersButton';
import PageHeader from './PageHeader';
import PageShell from './PageShell';

type CatalogPageShellProps = {
  title: ReactNode;
  description?: ReactNode;
  descriptionVisibility?: 'always' | 'desktop';
  actions?: ReactNode;
  filters?: ReactNode;
  results?: { noun: string; count: number; hasData: boolean; onClear: () => void };
  contentTopSpacing?: 'default' | 'none';
  className?: string;
  headerClassName?: string;
  filtersClassName?: string;
  contentClassName?: string;
  children: ReactNode;
};

export default function CatalogPageShell({
  title,
  description,
  descriptionVisibility = 'always',
  actions,
  filters,
  results,
  contentTopSpacing = 'default',
  className,
  headerClassName,
  filtersClassName,
  contentClassName,
  children,
}: CatalogPageShellProps) {
  const filtersRef = useRef<HTMLDivElement>(null);
  const reset = () => {
    results?.onClear();
    // Some catalogs already return focus to a specific control, such as the cost slider.
    if (!filtersRef.current?.contains(document.activeElement)) {
      filtersRef.current?.querySelector<HTMLButtonElement>('button:enabled')?.focus();
    }
  };
  return (
    <PageShell as='section' width='wide' className={className}>
      <PageHeader
        title={title}
        description={description}
        descriptionVisibility={descriptionVisibility}
        actions={actions}
        className={headerClassName}
      >
        {filters ? (
          <div
            ref={filtersRef}
            className={cn('mx-auto w-full max-w-2xl space-y-0 md:px-2', filtersClassName)}
          >
            {filters}
          </div>
        ) : null}
      </PageHeader>
      <div className={cn(contentTopSpacing === 'default' && 'mt-6 md:mt-8', contentClassName)}>
        {results?.count === 0 && (
          <div className='space-y-3 py-8 text-center'>
            <p role='status' className='text-muted-foreground'>
              {results.hasData ? '没有符合条件的' : '暂无'}
              {results.noun}
            </p>
            {results.hasData && <ClearFiltersButton onClick={reset} />}
          </div>
        )}
        {children}
      </div>
    </PageShell>
  );
}
