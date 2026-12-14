import { InlineExternalLink } from '@/components/ui/InlineExternalLink';

import { formatHistoryEventDate } from './onThisDay';

type Props = {
  year: number;
  date: string;
  href: string | undefined;
  compact?: boolean;
};

export default function OfficialUpdateLink({ year, date, href, compact = false }: Props) {
  const dateText = compact ? `${year}.${date}` : `${year}年 · ${formatHistoryEventDate(date)}`;
  if (!href) return <span>{dateText}</span>;

  const dateLabel = compact ? dateText : `${year}年${formatHistoryEventDate(date)}`;
  return (
    <InlineExternalLink
      href={href}
      ariaLabel={`${dateLabel}官方更新公告（在新标签页打开）`}
      className='inline-flex min-h-6 items-center whitespace-nowrap underline-offset-2'
    >
      {dateText}
    </InlineExternalLink>
  );
}
