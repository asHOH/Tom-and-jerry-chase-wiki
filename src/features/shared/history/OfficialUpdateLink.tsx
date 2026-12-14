import { InlineExternalLink } from '@/components/ui/InlineExternalLink';

import { formatHistoryEventDate } from './onThisDay';

type Props = {
  year: number;
  date: string;
  href: string | undefined;
  showDate?: boolean;
};

export default function OfficialUpdateLink({ year, date, href, showDate = false }: Props) {
  const dateText = `${year}.${date}`;
  if (!href) return showDate ? dateText : null;

  const dateLabel = showDate ? dateText : `${year}年${formatHistoryEventDate(date)}`;
  return (
    <InlineExternalLink
      href={href}
      ariaLabel={`${dateLabel}官方更新公告（在新标签页打开）`}
      className='inline-flex min-h-6 items-center gap-0.5 whitespace-nowrap underline-offset-2'
    >
      {showDate ? dateText : '官方更新公告'}
      {!showDate && <span aria-hidden='true'>↗</span>}
    </InlineExternalLink>
  );
}
