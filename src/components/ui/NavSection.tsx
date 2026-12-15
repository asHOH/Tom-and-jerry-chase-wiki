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
        'mt-12 flex flex-col items-center transition-all duration-300 ease-out md:mt-16',
        !compact && 'px-2 md:px-4',
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      )}
    >
      {title !== undefined && (
        <h2
          className={cn(
            'py-3 text-3xl leading-tight font-bold tracking-tight text-gray-800 md:text-4xl dark:text-white',
            compact ? 'mb-3' : 'mb-4'
          )}
          style={{ fontFamily: 'var(--font-display-stack)' }}
        >
          {title}
        </h2>
      )}
      <FactionButtonGroup
        className={cn(
          compact && 'grid max-w-4xl grid-cols-2',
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
