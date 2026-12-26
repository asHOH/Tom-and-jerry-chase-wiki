import { formatArticleDate, formatCompactDateTime, formatDottedDate } from './dateUtils';

describe('dateUtils', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 4, 12, 10, 0, 0));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('formatCompactDateTime', () => {
    it('omits the year for current-year dates', () => {
      expect(formatCompactDateTime(new Date(2026, 4, 10, 14, 49))).toBe('05-10 14:49');
    });

    it('keeps the year for dates outside the current year', () => {
      expect(formatCompactDateTime(new Date(2025, 4, 10, 14, 49))).toBe('2025-05-10 14:49');
    });

    it('returns the configured fallback for invalid dates', () => {
      expect(formatCompactDateTime('not-a-date', { invalidFallback: 'invalid' })).toBe('invalid');
    });

    it('keeps relative labels for comments and discussions', () => {
      const relative = { relativeRecent: true };
      expect(formatCompactDateTime(new Date(2026, 4, 12, 8, 30), relative)).toBe('今天 08:30');
      expect(formatCompactDateTime(new Date(2026, 4, 11, 8, 30), relative)).toBe('昨天 08:30');
      expect(formatCompactDateTime(new Date(2026, 4, 10, 8, 30), relative)).toBe('前天 08:30');
      expect(formatCompactDateTime(new Date(2026, 3, 9, 8, 30), relative)).toBe('04-09 08:30');
    });
  });

  describe('formatDottedDate', () => {
    it('always shows the year and omits leading zeros on months and days', () => {
      expect(formatDottedDate(new Date(2026, 4, 3, 14, 49))).toBe('2026.5.3');
      expect(formatDottedDate(new Date(2019, 5, 13, 14, 49))).toBe('2019.6.13');
    });

    it('returns the configured fallback for invalid dates', () => {
      expect(formatDottedDate('not-a-date', { invalidFallback: '日期未知' })).toBe('日期未知');
    });

    it('returns the configured fallback for missing dates', () => {
      expect(formatDottedDate(null, { invalidFallback: '日期未知' })).toBe('日期未知');
      expect(formatDottedDate(undefined, { invalidFallback: '日期未知' })).toBe('日期未知');
      expect(formatDottedDate(null)).toBe('');
    });
  });

  describe('formatArticleDate', () => {
    it('uses relative labels and keeps the time for the three most recent calendar days', () => {
      expect(formatArticleDate(new Date(2026, 4, 12, 8, 3))).toBe('今天 08:03');
      expect(formatArticleDate(new Date(2026, 4, 11, 9, 30))).toBe('昨天 09:30');
      expect(formatArticleDate(new Date(2026, 4, 10, 0, 1))).toBe('前天 00:01');
    });

    it('uses a full dotted date outside the relative window, including the current year', () => {
      expect(formatArticleDate(new Date(2026, 4, 9, 23, 59))).toBe('2026.5.9 23:59');
      expect(formatArticleDate(new Date(2019, 5, 13, 8, 30))).toBe('2019.6.13 08:30');
      expect(formatArticleDate(new Date(2026, 4, 13, 0, 0))).toBe('2026.5.13 00:00');
    });

    it('counts calendar days across New Year', () => {
      jest.setSystemTime(new Date(2026, 0, 1, 0, 1));
      expect(formatArticleDate(new Date(2025, 11, 31, 23, 59))).toBe('昨天 23:59');
      expect(formatArticleDate(new Date(2025, 11, 30, 8, 3))).toBe('前天 08:03');
      expect(formatArticleDate(new Date(2025, 11, 29, 23, 59))).toBe('2025.12.29 23:59');
    });

    it('does not render a time when the timestamp is invalid', () => {
      expect(formatArticleDate('not-a-date')).toBe('');
    });
  });
});
