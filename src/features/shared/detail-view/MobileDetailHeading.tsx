import type { ReactNode } from 'react';

import DiscussEditButtons from '@/components/ui/DiscussEditButtons';
import PageTitle from '@/components/ui/PageTitle';

type MobileDetailHeadingProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  isEditMode: boolean;
};

export default function MobileDetailHeading({
  title,
  subtitle,
  isEditMode,
}: MobileDetailHeadingProps) {
  return (
    <div className='flex flex-wrap items-start justify-between gap-x-2 gap-y-1'>
      <div className='min-w-0 wrap-anywhere'>
        <PageTitle className='py-0 text-2xl md:text-2xl'>{title}</PageTitle>
        {subtitle && <p className='text-muted-foreground text-lg font-normal'>{subtitle}</p>}
      </div>
      <DiscussEditButtons compact isEditMode={isEditMode} className='ml-auto shrink-0' />
    </div>
  );
}
