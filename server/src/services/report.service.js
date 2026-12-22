import { TIME_SLOT_ORDER } from '../utils/constants.js';
import {
  getMonthToDateRange,
  getPreviousMonthRange,
  getTodayDateString,
  roundToOneDecimal,
} from '../utils/dateUtils.js';
import {
  aggregateReadingsInRange,
  findReadingsInRange,
  getDailyTrendInRange,
  serializeReading,
} from '../repositories/reading.repository.js';

function formatSummaryStats(aggregate) {
  const totalReadings = aggregate._count?._all ?? 0;
  return {
    totalReadings,
    highestReading: totalReadings > 0 ? aggregate._max.glucoseValue : null,
    lowestReading: totalReadings > 0 ? aggregate._min.glucoseValue : null,
    averageReading: totalReadings > 0 ? roundToOneDecimal(aggregate._avg.glucoseValue) : null,
  };
}

function sortBySlotOrder(readings) {
  return [...readings].sort((a, b) => {
    const orderA = TIME_SLOT_ORDER[a.timeSlot] ?? 99;
    const orderB = TIME_SLOT_ORDER[b.timeSlot] ?? 99;
    return orderA - orderB;
  });
}

export async function getDailyReport(userId, dateParam) {
  const selectedDate = dateParam || getTodayDateString();

  const [aggregate, rows] = await Promise.all([
    aggregateReadingsInRange(userId, selectedDate, selectedDate),
    findReadingsInRange(userId, selectedDate, selectedDate),
  ]);

  const stats = formatSummaryStats(aggregate);
  const readings = sortBySlotOrder(rows.map(serializeReading));
  const isEmpty = stats.totalReadings === 0;

  return {
    reportType: 'daily',
    selectedDate,
    startDate: selectedDate,
    endDate: selectedDate,
    ...stats,
    readings,
    isEmpty,
    message: isEmpty ? `No glucose readings recorded for ${selectedDate}.` : null,
  };
}

export async function getMonthToDateReport(userId, dateParam) {
  const selectedDate = dateParam || getTodayDateString();
  const { startDate, endDate } = getMonthToDateRange(selectedDate);

  const [aggregate, dailyTrend] = await Promise.all([
    aggregateReadingsInRange(userId, startDate, endDate),
    getDailyTrendInRange(userId, startDate, endDate),
  ]);

  const stats = formatSummaryStats(aggregate);
  const isEmpty = stats.totalReadings === 0;

  return {
    reportType: 'month-to-date',
    selectedDate,
    startDate,
    endDate,
    ...stats,
    dailyTrend,
    isEmpty,
    message: isEmpty
      ? `No glucose readings recorded between ${startDate} and ${endDate}.`
      : null,
  };
}

export async function getPreviousMonthlyReport(userId, dateParam) {
  const selectedDate = dateParam || getTodayDateString();
  const { startDate, endDate, year, month, monthKey, monthLabel } =
    getPreviousMonthRange(selectedDate);

  const [aggregate, dailyTrend] = await Promise.all([
    aggregateReadingsInRange(userId, startDate, endDate),
    getDailyTrendInRange(userId, startDate, endDate),
  ]);

  const stats = formatSummaryStats(aggregate);
  const isEmpty = stats.totalReadings === 0;

  return {
    reportType: 'previous-monthly',
    selectedDate,
    startDate,
    endDate,
    year,
    month,
    monthKey,
    monthLabel,
    ...stats,
    dailyTrend,
    isEmpty,
    message: isEmpty
      ? `No glucose readings recorded for ${monthLabel}.`
      : null,
  };
}
