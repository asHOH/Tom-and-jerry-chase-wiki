'use client';

import type { ComponentType, HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/design';
import { useMobile } from '@/hooks/useMediaQuery';

import { VirtualGrid, type VirtualGridProps } from './VirtualGrid';

export const STANDARD_CATALOG_LAYOUT = {
  minItemWidth: 150,
  mobileMinItemWidth: 110,
  estimatedRowHeight: 240,
  mobileEstimatedRowHeight: 180,
} as const;

export type CatalogGridProps = Omit<VirtualGridProps, 'gapPx' | 'rowClassName'> & {
  mobileEstimatedRowHeight?: number | undefined;
  mobileMinItemWidth?: number | undefined;
  rowClassName?: string | undefined;
};

export type CatalogGridItemProps = HTMLAttributes<HTMLDivElement> & {
  clip?: boolean | undefined;
};

export function getCatalogGridRowClassName(rowClassName?: string | undefined) {
  return cn('auto-fit-grid grid-container grid', rowClassName);
}

export function CatalogGrid({
  estimatedRowHeight,
  minItemWidth,
  mobileEstimatedRowHeight,
  mobileMinItemWidth,
  rowClassName,
  ...props
}: CatalogGridProps) {
  const isMobile = useMobile();
  const effectiveEstimatedRowHeight =
    isMobile && mobileEstimatedRowHeight !== undefined
      ? mobileEstimatedRowHeight
      : estimatedRowHeight;
  const effectiveMinItemWidth =
    isMobile && mobileMinItemWidth !== undefined ? mobileMinItemWidth : minItemWidth;

  return (
    <VirtualGrid
      {...props}
      estimatedRowHeight={effectiveEstimatedRowHeight}
      gapPx={isMobile ? 12 : 16}
      minItemWidth={effectiveMinItemWidth}
      rowClassName={getCatalogGridRowClassName(rowClassName)}
    />
  );
}

export function CatalogGridItem({
  clip,
  className,
  children,
  ...props
}: CatalogGridItemProps & { children?: ReactNode }) {
  return (
    <div
      className={cn(
        'character-card transform transition-transform hover:-translate-y-1',
        clip && 'overflow-hidden rounded-lg',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function NamedCatalogGrid<T extends { name: string }>({
  items,
  Card,
}: {
  items: readonly T[];
  Card: ComponentType<{ entry: T }>;
}) {
  const cards = items.map((entry) => (
    <CatalogGridItem key={entry.name} clip>
      <Card entry={entry} />
    </CatalogGridItem>
  ));
  return <CatalogGrid items={cards} {...STANDARD_CATALOG_LAYOUT} />;
}
