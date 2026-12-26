import { InlineExternalLink } from '@/components/ui/InlineExternalLink';

import { formatHistoryEventDate } from './onThisDay';

type Props = {
  year: number;
  date: string;
  href: string | undefined;
};

export default function OfficialUpdateLink({ year, date, href }: Props) {
  const dateText = `${year}.${formatHistoryEventDate(date)}`;
  if (!href) return <span>{dateText}</span>;

  return (
    <InlineExternalLink
      href={href}
      ariaLabel={`${dateText}官方更新公告（在新标签页打开）`}
      className='inline-flex min-h-6 items-center whitespace-nowrap underline-offset-2'
    >
      {dateText}
    </InlineExternalLink>
  );
}
