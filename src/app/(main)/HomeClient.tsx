'use client';

import { useRef, useState } from 'react';

import { useMobile } from '@/hooks/useMediaQuery';
import { useUser } from '@/hooks/useUser';
import { SITE_NAME } from '@/constants/brand';
import { QQ_GROUP_NUMBER, QQ_GROUP_URL } from '@/constants/community';
import { isNavGroup, NAV_ITEMS, NavItem } from '@/constants/navigation';
import ExternalLinksDisplay from '@/components/ui/ExternalLinksDisplay';
import FeedbackSection, { FeedbackSectionRef } from '@/components/ui/FeedbackSection';
import HomePageSection from '@/components/ui/NavSection';
import OfficialSitesDisplay from '@/components/ui/OfficialSitesDisplay';
import PageHeader from '@/components/ui/PageHeader';
import PageShell from '@/components/ui/PageShell';
import HomepageNotices from '@/components/HomepageNotices';
import { ChatBubbleIcon, ChevronDownIcon } from '@/components/icons/CommonIcons';
import Link from '@/components/Link';
import LoginDialog from '@/components/LoginDialog';
import { ProjectStatement } from '@/components/ProjectStatement';
import TodayHighlightsCard from '@/components/TodayHighlightsCard';
import { VersionDisplay } from '@/components/VersionDisplay';
import { env } from '@/env';

type Props = { description: string; hasServiceKey: boolean };

export default function HomeContentClient({ description, hasServiceKey }: Props) {
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const feedbackSectionRef = useRef<FeedbackSectionRef>(null);
  const { nickname } = useUser();
  const isMobile = useMobile();
  const isFeedbackEnabled = env.NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL !== '1';

  // Double-click on 网站说明 now only triggers login dialog if not logged in
  // Edit mode is now controlled via ?edit=1 URL param on individual pages
  const handleDoubleClick = () => {
    if (feedbackSectionRef.current?.isOpen?.()) {
      return;
    }

    // Show login dialog if not logged in (for user convenience)
    if (!nickname && env.NEXT_PUBLIC_DISABLE_ARTICLES !== '1' && hasServiceKey) {
      setShowLoginDialog(true);
    }
  };

  const getSectionButtons = (items: readonly NavItem[]) => {
    const allNavItems = NAV_ITEMS.flatMap((entry) =>
      isNavGroup(entry) ? entry.children : [entry]
    );
    return items
      .map((item) => {
        const navItem = allNavItems.find((n) => n.id === item.id);
        if (!navItem) return null;
        return {
          imageSrc: navItem.iconSrc,
          imageAlt: navItem.iconAlt,
          title: navItem.label,
          description: navItem.description,
          href: navItem.href,
          ariaLabel: `${navItem.label}：${navItem.description}`,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  };

  return (
    <PageShell width='wide' className='space-y-6'>
      <PageHeader title={SITE_NAME} description={description} descriptionVisibility='desktop' />

      {NAV_ITEMS.map((section, index) => {
        const buttons = getSectionButtons(section.children);
        if (buttons.length === 0) return null;
        return <HomePageSection key={index} title={section.label} buttons={buttons} compact />;
      })}

      <hr className='border-border mx-auto max-w-4xl md:my-8' />

      <TodayHighlightsCard />

      <div className='mx-auto max-w-4xl md:my-8'>
        <HomepageNotices />
      </div>

      <footer className='border-border mx-auto max-w-4xl border-t pt-5 text-center text-sm'>
        <h2 className='mb-2 text-left text-lg font-bold' onDoubleClick={handleDoubleClick}>
          网站说明
        </h2>
        <ProjectStatement
          {...(isFeedbackEnabled
            ? { onFeedbackClick: () => feedbackSectionRef.current?.openFeedback() }
            : {})}
        />
        <details className='group mt-4'>
          <summary className='border-border focus-visible:ring-focus cursor-pointer list-none border-b px-1 py-1 focus-visible:ring-2'>
            <h2 className='flex items-center justify-between text-base font-bold'>
              站点列表
              <ChevronDownIcon className='size-4 -rotate-90 group-open:rotate-0' />
            </h2>
          </summary>
          <div className='space-y-6 py-6'>
            <OfficialSitesDisplay />
            <ExternalLinksDisplay />
          </div>
        </details>
        <div className='mt-3 flex flex-wrap items-center justify-center gap-x-5 font-medium text-blue-600 dark:text-blue-400'>
          <a
            href={QQ_GROUP_URL}
            target='_blank'
            rel='noopener noreferrer'
            className='focus-visible:ring-focus inline-flex items-center gap-1.5 py-2 hover:underline focus-visible:ring-2'
            aria-label={`加入QQ交流群 ${QQ_GROUP_NUMBER}（在新窗口打开）`}
          >
            <ChatBubbleIcon className='size-4' strokeWidth={2} />
            <span>加入QQ交流群 {QQ_GROUP_NUMBER}</span>
            <span aria-hidden='true'>↗</span>
          </a>
          <div className='flex gap-5'>
            <FeedbackSection ref={feedbackSectionRef} inline />
            <Link
              href='/usages/use'
              className='focus-visible:ring-focus py-2 hover:underline focus-visible:ring-2'
            >
              使用指南
            </Link>
          </div>
        </div>
        <VersionDisplay />
      </footer>

      <LoginDialog
        open={showLoginDialog}
        onClose={() => setShowLoginDialog(false)}
        isMobile={isMobile}
      />
    </PageShell>
  );
}
