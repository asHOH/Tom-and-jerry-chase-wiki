'use client';

import PageDescription from '@/components/ui/PageDescription';

import { mechanicsSectionsList, type SectionName } from './sections';
import MechanicsArticle from './sections/ArticlesIndex';
import TraitCollection from './sections/TraitCollection';
import MechanicsNavigation from './shared/MechanicsNavigation';

interface MechanicsSectionProps {
  sectionName?: SectionName;
  description?: string;
}

function renderSection(name?: SectionName) {
  if (!name || !mechanicsSectionsList.includes(name)) {
    return (
      <header className='space-y-2 p-2 text-center'>
        <PageDescription>请在上方选择界面</PageDescription>
      </header>
    );
  }
  if (name === 'traitCollection') return <TraitCollection />;
  return <MechanicsArticle key={name} name={name} />;
}

export default function MechanicsSection({ sectionName, description = '' }: MechanicsSectionProps) {
  return (
    <MechanicsNavigation description={description}>
      {renderSection(sectionName)}
    </MechanicsNavigation>
  );
}
