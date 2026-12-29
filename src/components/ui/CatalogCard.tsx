'use client';

import { Fragment, type ReactNode } from 'react';

import { cn } from '@/lib/design';
import { useMobile } from '@/hooks/useMediaQuery';
import EntityCardFrame from '@/components/ui/EntityCardFrame';
import GameImage from '@/components/ui/GameImage';

import type { GameImageSize } from './gameImageDimensions';

type CatalogCardProps = {
  title: string;
  imageSrc: string;
  imageAlt: string;
  ariaLabel: string;
  tags?: ReactNode;
  tagsAriaLabel?: string;
  overlay?: ReactNode;
  href?: string;
  preserveEditParam?: boolean;
  imageSize?: GameImageSize;
  imageClassName?: string;
  contentClassName?: string;
  titleClassName?: string;
  tagsClassName?: string;
  className?: string;
  preload?: boolean;
  twoLineTitle?: boolean;
  titleLengthForCompact?: number;
};

const defaultImageClassName = 'h-32 w-auto hover:scale-105 md:h-auto';
const defaultContentClassName = 'w-full pt-1 pb-3 text-center md:px-3';
const defaultTagsClassName =
  'flex flex-wrap items-center justify-center gap-1.5 text-sm text-gray-600 dark:text-gray-300';

const titleWords =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh-CN', { granularity: 'word' })
    : null;

// A hyphen already separates a map from its variant. Otherwise prefer Chinese word boundaries.
function titleWithBreaks(title: string) {
  if (title.includes('-') || !titleWords) return title;

  return Array.from(titleWords.segment(title), ({ segment, index }) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {segment}
    </Fragment>
  ));
}

export default function CatalogCard({
  title,
  imageSrc,
  imageAlt,
  ariaLabel,
  tags,
  tagsAriaLabel,
  overlay,
  href,
  preserveEditParam,
  imageSize = 'ITEM_CARD',
  imageClassName,
  contentClassName,
  titleClassName,
  tagsClassName,
  className,
  preload = false,
  twoLineTitle = false,
  titleLengthForCompact = 6,
}: CatalogCardProps) {
  const isMobile = useMobile();
  const shouldUseCompactTitle = isMobile && title.length >= titleLengthForCompact;
  const navigationProps = href
    ? {
        href,
        preserveEditParam: preserveEditParam ?? false,
      }
    : {};

  return (
    <EntityCardFrame
      variant='catalog'
      aria-label={ariaLabel}
      className={className ?? ''}
      {...navigationProps}
    >
      <div className={overlay ? 'relative' : undefined}>
        <GameImage
          src={imageSrc}
          alt={imageAlt}
          size={imageSize}
          className={cn(defaultImageClassName, imageClassName)}
          preload={preload}
        />
        {overlay}
      </div>
      <div className={cn(defaultContentClassName, contentClassName)}>
        <h3
          className={cn(
            'h-6 font-bold text-gray-800 dark:text-white',
            twoLineTitle ? 'flex items-end justify-center' : 'whitespace-pre',
            shouldUseCompactTitle ? 'text-base' : 'mb-1 text-lg',
            titleClassName
          )}
          aria-label={twoLineTitle ? title : undefined}
          title={twoLineTitle ? title : undefined}
        >
          {twoLineTitle ? (
            // Grow upward into the gap above the fixed-height heading, never toward the tags.
            <span
              className={cn(
                'line-clamp-2 w-full text-balance wrap-anywhere break-keep',
                shouldUseCompactTitle ? 'min-h-6 content-center leading-4.5' : 'leading-5'
              )}
            >
              {title.length >= titleLengthForCompact ? titleWithBreaks(title) : title}
            </span>
          ) : (
            title
          )}
        </h3>
        {tags && (
          <div
            className={cn(defaultTagsClassName, tagsClassName)}
            role='group'
            aria-label={tagsAriaLabel ?? `${title}属性`}
          >
            {tags}
          </div>
        )}
      </div>
    </EntityCardFrame>
  );
}
