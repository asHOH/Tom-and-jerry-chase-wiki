import React from 'react';

import { cn } from '@/lib/design';
import ActionTile from '@/components/ui/ActionTile';
import Image from '@/components/Image';

interface FactionButtonProps {
  emoji?: string;
  imageSrc?: string;
  imageAlt?: string;
  title?: string;
  description: string;
  href?: string;
  onClick?: () => void;
  ariaLabel: string;
  className?: string;
  compact?: boolean | undefined;

  preload?: boolean;
}

function FactionButton({
  emoji,
  imageSrc,
  imageAlt,
  title,
  description,
  href,
  onClick,
  ariaLabel,
  className,
  compact,
  preload = false,
}: FactionButtonProps) {
  const icon = imageSrc ? (
    <Image
      src={imageSrc}
      alt={imageAlt ?? title ?? ''}
      width={36}
      height={36}
      className='faction-button-image'
      preload={preload}
    />
  ) : emoji ? (
    <span className='text-xl md:text-2xl'>{emoji}</span>
  ) : null;

  const titleContent = (
    <span className='flex items-center gap-2 md:gap-3'>
      {icon}
      {title != undefined ? <span>{title}</span> : null}
    </span>
  );

  const tileProps = {
    title: titleContent,
    description,
    ariaLabel,
    layout: 'stacked' as const,
    className: cn(
      'flex-1 gap-1 px-0 py-3 hover:-translate-y-0.5 hover:shadow-lg md:gap-2',
      compact && 'min-w-0',
      className
    ),
    titleClassName: compact ? 'text-base md:text-2xl' : 'text-xl md:text-2xl',
    descriptionClassName: cn('mt-0.5 text-xs md:mt-1 md:text-sm', compact && 'max-md:hidden'),
    ...(href ? { href } : {}),
    ...(onClick ? { onClick } : {}),
  };

  return <ActionTile {...tileProps} />;
}

export default React.memo(FactionButton);
