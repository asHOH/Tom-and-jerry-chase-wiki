'use client';

import React from 'react';
import { useIntersectionObserver } from 'usehooks-ts';

import { cn } from '@/lib/design';
import FactionButton from '@/components/ui/FactionButton';
import FactionButtonGroup from '@/components/ui/FactionButtonGroup';

interface FactionButtonProps {
  imageSrc: string;
  imageAlt: string;
  title?: string;
  description: string;
  href: string;
  ariaLabel: string;
}

interface HomePageSectionProps {
  title?: string;
  buttons: FactionButtonProps[];
  compact?: boolean;
}

const HomePageSection: React.FC<HomePageSectionProps> = ({ title, buttons, compact }) => {
  const [sectionRef, isVisible] = useIntersectionObserver({
    threshold: 0.1,
    freezeOnceVisible: true,
    rootMargin: '0px 0px -10% 0px',
  });

  return (
    <div
      ref={sectionRef}
      className={cn(
        'flex flex-col items-center transition-all duration-300 ease-out',
        compact ? 'mx-auto max-w-4xl' : 'mt-12 px-2 md:mt-16 md:px-4',
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      )}
    >
      {title !== undefined && (
        <h2
          className={cn(
            'leading-tight font-bold tracking-tight text-gray-800 dark:text-white',
            compact ? 'mb-2 self-start text-lg md:text-xl' : 'mb-4 py-3 text-3xl md:text-4xl'
          )}
          style={{ fontFamily: 'var(--font-display-stack)' }}
        >
          {title}
        </h2>
      )}
      <FactionButtonGroup
        className={cn(
          compact && 'grid max-w-none grid-cols-2',
          compact && buttons.length === 6 && 'md:grid-cols-3',
          !compact && buttons.length === 4 && 'sm:grid sm:grid-cols-2'
        )}
      >
        {buttons.map((button) => (
          <FactionButton
            key={button.href}
            imageSrc={button.imageSrc}
            imageAlt={button.imageAlt}
            title={button.title || ''}
            description={button.description}
            href={button.href}
            ariaLabel={button.ariaLabel}
            compact={compact}
            preload
          />
        ))}
      </FactionButtonGroup>
    </div>
  );
};

export default HomePageSection;
