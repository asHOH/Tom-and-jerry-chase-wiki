import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { generateArticleMetadata } from '@/lib/metadataUtils';
import { SITE_URL } from '@/constants/seo';
import MechanicsSection from '@/features/mechanics/mechanicsSection';
import { MECHANICS_NAV_ITEMS, mechanicsSectionsList } from '@/features/mechanics/sections';

const DESCRIPTION = '详细介绍游戏内的局内机制（该界面建设中）';

type PageProps = { params: Promise<{ sectionName: string }> };

function findSection(sectionName: string) {
  const id = decodeURIComponent(sectionName);
  return MECHANICS_NAV_ITEMS.find((section) => section.id === id);
}

export function generateStaticParams() {
  return mechanicsSectionsList.map((sectionName) => ({ sectionName }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const section = findSection((await params).sectionName);
  if (!section) return {};

  return generateArticleMetadata({
    title: section.label,
    description: DESCRIPTION,
    keywords: [section.label],
    canonicalUrl: `${SITE_URL}${section.href}`,
  });
}

export default async function MechanicsDetailPage({ params }: PageProps) {
  const section = findSection((await params).sectionName);
  if (!section) notFound();

  return <MechanicsSection sectionName={section.id} description={DESCRIPTION} />;
}
