'use client';

import type { MouseEvent, ReactNode } from 'react';

import { cn } from '@/lib/design';
import Button from '@/components/ui/Button';
import Link from '@/components/Link';

export type ActionTileProps = {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  ariaLabel: string;
  layout?: 'inline' | 'stacked';
  size?: 'sm' | 'md';
  tone?: 'default' | 'active';
  interaction?: 'normal' | 'current-page' | 'disabled';
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
};

const sizeClasses = {
  inline: {
    sm: 'h-9 gap-1 px-1',
    md: 'h-12 gap-2 px-2',
  },
  stacked: {
    sm: 'min-w-45 gap-1 px-4 py-3',
    md: 'min-w-45 gap-2 px-6 py-4',
  },
} as const;

export default function ActionTile({
  title,
  description,
  icon,
  href,
  external = false,
  onClick,
  ariaLabel,
  layout = 'inline',
  size = 'md',
  tone = 'default',
  interaction = 'normal',
  className,
  titleClassName,
  descriptionClassName,
}: ActionTileProps) {
  const isCurrentPage = interaction === 'current-page';
  const isDisabled = interaction === 'disabled';
  const isBlocked = isCurrentPage || isDisabled;
  const allowHoverAccent = tone === 'default' && interaction === 'normal';

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (isBlocked) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    onClick?.();
  };

  const tileClasses = cn(
    'group/action-tile overflow-hidden shadow-md transition-all duration-300 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
    layout === 'inline'
      ? 'flex items-center rounded-lg'
      : 'flex flex-col items-center justify-center rounded-md text-center',
    sizeClasses[layout][size],
    tone === 'active'
      ? layout === 'inline'
        ? 'bg-action-primary text-action-primary-foreground'
        : 'bg-blue-100 text-blue-900 ring-2 ring-blue-500 dark:bg-blue-900/40 dark:text-blue-100 dark:ring-blue-400'
      : 'bg-control text-gray-800 dark:text-gray-200',
    allowHoverAccent &&
      'hover:-translate-y-1 hover:bg-action-primary-hover hover:text-action-primary-foreground',
    isCurrentPage && 'pointer-events-none cursor-not-allowed',
    isDisabled && 'cursor-not-allowed opacity-60',
    className
  );

  const contentRowClasses = cn('flex items-center', layout === 'inline' ? 'w-full' : 'gap-3');

  const iconClasses = 'shrink-0 text-current';

  const titleClasses = cn(
    layout === 'inline'
      ? cn('truncate', size === 'sm' ? 'text-xs' : 'text-sm')
      : cn('font-bold whitespace-nowrap', size === 'sm' ? 'text-xl' : 'text-2xl'),
    allowHoverAccent && 'group-hover/action-tile:text-action-primary-foreground',
    titleClassName
  );

  const descriptionClasses = cn(
    'mt-1 text-sm',
    tone === 'active'
      ? 'text-blue-700 dark:text-blue-300'
      : 'text-muted-foreground dark:text-gray-300',
    allowHoverAccent && 'group-hover/action-tile:text-action-primary-foreground',
    descriptionClassName
  );

  const content = (
    <>
      {layout === 'inline' ? (
        <>
          {icon ? <span className={iconClasses}>{icon}</span> : null}
          <span className={titleClasses}>{title}</span>
        </>
      ) : (
        <>
          <div className={contentRowClasses}>
            {icon ? <span className={iconClasses}>{icon}</span> : null}
            <span className={titleClasses}>{title}</span>
          </div>
          {description ? <div className={descriptionClasses}>{description}</div> : null}
        </>
      )}
    </>
  );

  if (href) {
    const sharedProps = {
      className: tileClasses,
      onClick: handleClick,
      'aria-label': ariaLabel,
      ...(isBlocked ? { 'aria-disabled': true, tabIndex: -1 } : {}),
      ...(isCurrentPage ? { 'aria-current': 'page' as const } : {}),
    };

    if (external) {
      return (
        <a href={href} rel='noopener noreferrer' target='_blank' {...sharedProps}>
          {content}
        </a>
      );
    }

    return (
      <Link href={href} {...sharedProps}>
        {content}
      </Link>
    );
  }

  return (
    <Button
      variant='unstyled'
      type='button'
      className={tileClasses}
      disabled={isDisabled}
      onClick={handleClick}
      aria-label={ariaLabel}
      {...(isBlocked ? { 'aria-disabled': true, tabIndex: -1 } : {})}
      {...(isCurrentPage ? { 'aria-current': 'page' as const } : {})}
    >
      {content}
    </Button>
  );
}
