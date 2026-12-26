import { differenceInCalendarDays, format, isSameYear } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export type DateInput = string | number | Date;
type OptionalDateInput = DateInput | null | undefined;

type CompactDateTimeOptions = {
  relativeRecent?: boolean;
  invalidFallback?: string;
};

function recentDayLabel(date: Date, now: Date) {
  return ['今天', '昨天', '前天'][differenceInCalendarDays(now, date)];
}

export function formatDottedDate(value: OptionalDateInput, options?: { invalidFallback?: string }) {
  if (value == null) return options?.invalidFallback ?? '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return options?.invalidFallback ?? '';

  return format(date, 'yyyy.M.d');
}

/**
 * Formats timestamps with compact current-year dates.
 */
export function formatCompactDateTime(value: DateInput, options?: CompactDateTimeOptions) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return options?.invalidFallback ?? '';
  }

  const now = new Date();
  const timePart = format(date, 'HH:mm', { locale: zhCN });

  const label = options?.relativeRecent && recentDayLabel(date, now);
  if (label) return `${label} ${timePart}`;

  if (isSameYear(date, now)) {
    return `${format(date, 'MM-dd', { locale: zhCN })} ${timePart}`;
  }

  return `${format(date, 'yyyy-MM-dd', { locale: zhCN })} ${timePart}`;
}

export function formatArticleDate(value: DateInput) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const day = recentDayLabel(date, new Date()) ?? formatDottedDate(date);
  return `${day} ${format(date, 'HH:mm')}`;
}
