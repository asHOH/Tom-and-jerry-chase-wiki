'use client';

import type { ComponentType } from 'react';

import PageDescription from '@/components/ui/PageDescription';
import SectionNavigationShell from '@/components/ui/SectionNavigationShell';
import StyledMDX from '@/components/ui/StyledMDX';

import EditMDX from './articles/Edit.mdx';
import ManageMDX from './articles/Manage.mdx';
import UseMDX from './articles/Use.mdx';
import { USAGES_NAV_ITEMS, usagesSectionsList, type SectionName } from './sections';

const articles = {
  use: UseMDX,
  edit: EditMDX,
  manage: ManageMDX,
} satisfies Record<SectionName, ComponentType>;

interface UsagesSectionProps {
  sectionName?: SectionName;
  description?: string;
}

export default function UsagesSection({ sectionName, description = '' }: UsagesSectionProps) {
  const Article =
    sectionName && usagesSectionsList.includes(sectionName) ? articles[sectionName] : null;

  return (
    <SectionNavigationShell
      title='网站说明'
      description={description}
      items={USAGES_NAV_ITEMS}
      bottomNavigation='always'
    >
      {Article ? (
        <StyledMDX key={sectionName} className='article-content'>
          <Article />
        </StyledMDX>
      ) : (
        <header className='space-y-2 p-2 text-center'>
          <PageDescription>请在上方选择界面</PageDescription>
        </header>
      )}
    </SectionNavigationShell>
  );
}
