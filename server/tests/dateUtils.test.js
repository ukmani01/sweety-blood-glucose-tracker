import { describe, it, expect } from 'vitest';
import {
  isValidDateString,
  isValidMonthString,
  parseDateStringToUTC,
  formatUTCDateToString,
  isFutureDate,
  addDaysToDateString,
  getMonthRange,
  getMonthToDateRange,
  getPreviousMonthRange,
  roundToOneDecimal,
} from '../src/utils/dateUtils.js';

describe('dateUtils (timezone-safe calendar arithmetic)', () => {
  it('validates real calendar dates and rejects invalid ones', () => {
    expect(isValidDateString('2026-12-22')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true); // Leap year
    expect(isValidDateString('2025-02-29')).toBe(false); // Non-leap year
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('2026-04-31')).toBe(false);
    expect(isValidDateString('22-12-2026')).toBe(false);
    expect(isValidDateString('')).toBe(false);
  });

  it('validates YYYY-MM month strings', () => {
    expect(isValidMonthString('2026-01')).toBe(true);
    expect(isValidMonthString('2026-12')).toBe(true);
    expect(isValidMonthString('2026-00')).toBe(false);
    expect(isValidMonthString('2026-13')).toBe(false);
    expect(isValidMonthString('2026-1')).toBe(false);
  });

  it('round-trips YYYY-MM-DD through UTC Date without shifting days', () => {
    const input = '2026-01-01';
    const utcDate = parseDateStringToUTC(input);
    expect(utcDate.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(formatUTCDateToString(utcDate)).toBe(input);
  });

  it('detects future dates accurately', () => {
    expect(isFutureDate('2026-12-23', '2026-12-22')).toBe(true);
    expect(isFutureDate('2026-12-22', '2026-12-22')).toBe(false);
    expect(isFutureDate('2026-12-21', '2026-12-22')).toBe(false);
  });

  it('adds and subtracts days across month and year boundaries', () => {
    expect(addDaysToDateString('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToDateString('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDaysToDateString('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('computes month and month-to-date ranges correctly', () => {
    expect(getMonthRange('2024-02')).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
    });
    expect(getMonthToDateRange('2026-12-22')).toEqual({
      startDate: '2026-12-01',
      endDate: '2026-12-22',
    });
  });

  it('computes previous calendar month across January and leap-year March', () => {
    const janPrev = getPreviousMonthRange('2026-01-15');
    expect(janPrev.startDate).toBe('2025-12-01');
    expect(janPrev.endDate).toBe('2025-12-31');
    expect(janPrev.monthKey).toBe('2025-12');

    const leapMarPrev = getPreviousMonthRange('2024-03-10');
    expect(leapMarPrev.startDate).toBe('2024-02-01');
    expect(leapMarPrev.endDate).toBe('2024-02-29');
  });

  it('rounds numeric averages to 1 decimal place', () => {
    expect(roundToOneDecimal(116.6666)).toBe(116.7);
    expect(roundToOneDecimal(120)).toBe(120);
    expect(roundToOneDecimal(null)).toBeNull();
  });
});
