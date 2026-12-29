import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { generateArticleMetadata } from '@/lib/metadataUtils';
import { SITE_URL } from '@/constants/seo';
import { USAGES_NAV_ITEMS, usagesSectionsList } from '@/features/usages/sections';
import UsagesSection from '@/features/usages/usagesSection';

const DESCRIPTION = '本网站的使用指南';

type PageProps = { params: Promise<{ sectionName: string }> };

function findSection(sectionName: string) {
  const id = decodeURIComponent(sectionName);
  return USAGES_NAV_ITEMS.find((section) => section.id === id);
}

export function generateStaticParams() {
  return usagesSectionsList.map((sectionName) => ({ sectionName }));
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

export default async function UsagesDetailPage({ params }: PageProps) {
  const section = findSection((await params).sectionName);
  if (!section) notFound();

  return <UsagesSection sectionName={section.id} description={DESCRIPTION} />;
}
