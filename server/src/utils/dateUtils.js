const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_REGEX = /^(\d{4})-(\d{2})$/;

/**
 * Validates that a string is a real calendar date formatted strictly as YYYY-MM-DD.
 */
export function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const match = DATE_REGEX.exec(dateStr);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

/**
 * Validates a YYYY-MM month string.
 */
export function isValidMonthString(monthStr) {
  if (typeof monthStr !== 'string') return false;
  const match = MONTH_REGEX.exec(monthStr);
  if (!match) return false;
  const month = Number(match[2]);
  return month >= 1 && month <= 12;
}

/**
 * Converts a validated YYYY-MM-DD string into a UTC midnight Date object
 * suitable for PostgreSQL DATE columns via Prisma (avoids local timezone shifts).
 */
export function parseDateStringToUTC(dateStr) {
  if (!isValidDateString(dateStr)) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Formats a Prisma Date (PostgreSQL DATE) or Date instance into YYYY-MM-DD using UTC fields.
 */
export function formatUTCDateToString(date) {
  if (typeof date === 'string' && isValidDateString(date)) {
    return date;
  }
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's date as YYYY-MM-DD in the configured timezone (or system local timezone).
 */
export function getTodayDateString(timeZone = process.env.APP_TIMEZONE || undefined) {
  const now = new Date();
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  };

  if (timeZone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', { ...options, timeZone });
      const parts = formatter.formatToParts(now);
      const y = parts.find((p) => p.type === 'year')?.value;
      const m = parts.find((p) => p.type === 'month')?.value;
      const d = parts.find((p) => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    } catch {
      // Fallback to local clock if APP_TIMEZONE is unrecognized
    }
  }

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a validated YYYY-MM-DD date string is strictly after today.
 */
export function isFutureDate(dateStr, todayStr = getTodayDateString()) {
  return dateStr > todayStr;
}

/**
 * Adds (or subtracts) a whole number of calendar days using UTC arithmetic.
 */
export function addDaysToDateString(dateStr, days) {
  const d = parseDateStringToUTC(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  return formatUTCDateToString(d);
}

/**
 * Returns { startDate, endDate } as YYYY-MM-DD strings for a given YYYY-MM month.
 */
export function getMonthRange(monthStr) {
  if (!isValidMonthString(monthStr)) {
    throw new Error(`Invalid month string: ${monthStr}`);
  }
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  // Day 0 of next month is the last calendar day of the target month
  const end = new Date(Date.UTC(year, month, 0));
  return {
    startDate: formatUTCDateToString(start),
    endDate: formatUTCDateToString(end),
  };
}

/**
 * Returns { startDate, endDate } for month-to-date through the given dateStr (inclusive).
 */
export function getMonthToDateRange(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  return {
    startDate: start,
    endDate: dateStr,
  };
}

/**
 * Returns { startDate, endDate, monthLabel, year, month } for the full previous calendar month
 * relative to dateStr. Handles January -> previous December and leap-year Februaries.
 */
export function getPreviousMonthRange(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const monthStr = `${prevYear}-${String(prevMonth).padStart(2, '0')}`;
  const { startDate, endDate } = getMonthRange(monthStr);

  const labelFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return {
    startDate,
    endDate,
    year: prevYear,
    month: prevMonth,
    monthKey: monthStr,
    monthLabel: labelFormatter.format(parseDateStringToUTC(startDate)),
  };
}

/**
 * Rounds a number to 1 decimal place safely, returning null for null/undefined/NaN.
 */
export function roundToOneDecimal(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }
  return Math.round(Number(value) * 10) / 10;
}
