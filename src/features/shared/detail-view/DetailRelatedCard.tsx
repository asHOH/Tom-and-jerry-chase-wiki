import type { ReactNode } from 'react';

import AccordionCard from '@/components/ui/AccordionCard';
import CollapseCard from '@/components/ui/CollapseCard';

type DetailRelatedCardItem = {
  id: string;
  title: string;
  children: ReactNode;
  count: number;
  activeColor?: 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'purple' | 'blue';
};

type DetailRelatedCardProps = {
  title: string;
  color: 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'purple' | 'blue' | 'lime';
  items: DetailRelatedCardItem[];
  singleContent: ReactNode;
  lazyMountContent?: boolean;
  openOnHashTargets?: string;
  /** 保留数量为 0 的栏目（用于展示空的本体/衍生物/原型栏）。 */
  keepEmptyItems?: boolean;
};

const contentClassName =
  'bg-surface-sunken/80 rounded-b-md px-3 pt-2 pb-3 whitespace-pre-wrap shadow-sm';

const titleClassName = 'rounded-t-md border px-3 pt-1.5 pb-1';
const collapsedTitleClassName = 'rounded-md';
const accordionTitleClassName = 'mb-2 gap-1 rounded-lg bg-surface-muted/80 p-1';
const accordionButtonClassName =
  'min-w-fit rounded-md border border-transparent bg-transparent px-2.5 py-1.5 text-gray-600 hover:bg-control-hover/70 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white';
const accordionActiveButtonClassName =
  'bg-surface-sunken border-orange-200/80 text-orange-700 shadow-sm not-italic no-underline hover:bg-surface-sunken hover:text-orange-700 dark:border-orange-700/70 dark:text-orange-200 dark:hover:bg-surface-sunken dark:hover:text-orange-200';
const accordionContentContainerClassName = 'mt-2';

export default function DetailRelatedCard({
  title,
  color,
  items,
  singleContent,
  lazyMountContent = false,
  openOnHashTargets,
  keepEmptyItems = false,
}: DetailRelatedCardProps) {
  const visibleItems = keepEmptyItems ? items : items.filter((item) => item.count > 0);
  const accordionItems = visibleItems.map(({ count: _count, ...item }) => item);
  const firstVisibleItem = visibleItems[0];
  const defaultOpenItem =
    firstVisibleItem?.count === 0 ? (visibleItems[1] ?? firstVisibleItem) : firstVisibleItem;
  const defaultOpenId = defaultOpenItem?.id;
  const accordionProps = defaultOpenId ? { defaultOpenId } : {};

  return (
    <CollapseCard
      title={title}
      size='xs'
      className={contentClassName}
      titleClassName={titleClassName}
      collapsedTitleClassName={collapsedTitleClassName}
      color={color}
      lazyMount={lazyMountContent}
      {...(openOnHashTargets ? { openOnHashTargets } : {})}
    >
      {visibleItems.length <= 1 ? (
        <div>{visibleItems[0]?.children ?? singleContent}</div>
      ) : (
        <div>
          <AccordionCard
            items={accordionItems}
            size='xs'
            useDefaultButtonColors={false}
            titleClassName={accordionTitleClassName}
            buttonClassName={accordionButtonClassName}
            activeButtonClassName={accordionActiveButtonClassName}
            contentContainerClassName={accordionContentContainerClassName}
            {...accordionProps}
          />
        </div>
      )}
    </CollapseCard>
  );
}
