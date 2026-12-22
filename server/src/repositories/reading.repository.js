import { prisma } from '../config/prisma.js';
import { formatUTCDateToString, parseDateStringToUTC } from '../utils/dateUtils.js';

/**
 * Formats a database reading record so the date is always returned as YYYY-MM-DD
 * without timezone drift.
 */
export function serializeReading(reading) {
  if (!reading) return null;
  return {
    id: reading.id,
    userId: reading.userId,
    date: formatUTCDateToString(reading.date),
    timeSlot: reading.timeSlot,
    glucoseValue: reading.glucoseValue,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

/**
 * Locks the owning user row for the remainder of the transaction.
 * Prevents race conditions where concurrent inserts/updates bypass the 4-readings-per-day cap.
 */
export async function lockUserForReadingMutation(tx, userId) {
  await tx.$queryRaw`SELECT id FROM "users" WHERE id = ${userId}::uuid FOR UPDATE`;
}

export async function countReadingsForUserDate(tx, userId, dateStr, excludeId = null) {
  return tx.glucoseReading.count({
    where: {
      userId,
      date: parseDateStringToUTC(dateStr),
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
}

export async function findDuplicateSlot(tx, userId, dateStr, timeSlot, excludeId = null) {
  return tx.glucoseReading.findFirst({
    where: {
      userId,
      date: parseDateStringToUTC(dateStr),
      timeSlot,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
}

export async function createReadingTx(tx, { userId, dateStr, timeSlot, glucoseValue }) {
  return tx.glucoseReading.create({
    data: {
      userId,
      date: parseDateStringToUTC(dateStr),
      timeSlot,
      glucoseValue,
    },
  });
}

export async function findReadingByIdAndUser(id, userId, client = prisma) {
  return client.glucoseReading.findFirst({
    where: { id, userId },
  });
}

export async function updateReadingTx(tx, id, { dateStr, timeSlot, glucoseValue }) {
  return tx.glucoseReading.update({
    where: { id },
    data: {
      ...(dateStr !== undefined ? { date: parseDateStringToUTC(dateStr) } : {}),
      ...(timeSlot !== undefined ? { timeSlot } : {}),
      ...(glucoseValue !== undefined ? { glucoseValue } : {}),
    },
  });
}

export async function deleteReadingByIdAndUser(id, userId) {
  // Atomic deleteMany scoped by both id and userId prevents cross-user deletion races
  return prisma.glucoseReading.deleteMany({
    where: { id, userId },
  });
}

export async function findReadingsPaginated({
  userId,
  dateFilter = null,
  startDate = null,
  endDate = null,
  sortBy = 'date',
  sortOrder = 'desc',
  page = 1,
  limit = 20,
}) {
  const where = { userId };

  if (dateFilter) {
    where.date = parseDateStringToUTC(dateFilter);
  } else if (startDate && endDate) {
    where.date = {
      gte: parseDateStringToUTC(startDate),
      lte: parseDateStringToUTC(endDate),
    };
  }

  const orderBy =
    sortBy === 'date'
      ? [{ date: sortOrder }, { createdAt: sortOrder }]
      : [{ [sortBy]: sortOrder }, { date: 'desc' }];

  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    prisma.glucoseReading.findMany({
      where,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.glucoseReading.count({ where }),
  ]);

  return { rows, total };
}

export async function aggregateReadingsInRange(userId, startDateStr, endDateStr) {
  return prisma.glucoseReading.aggregate({
    where: {
      userId,
      date: {
        gte: parseDateStringToUTC(startDateStr),
        lte: parseDateStringToUTC(endDateStr),
      },
    },
    _max: { glucoseValue: true },
    _min: { glucoseValue: true },
    _avg: { glucoseValue: true },
    _count: { _all: true },
  });
}

export async function findReadingsInRange(userId, startDateStr, endDateStr) {
  return prisma.glucoseReading.findMany({
    where: {
      userId,
      date: {
        gte: parseDateStringToUTC(startDateStr),
        lte: parseDateStringToUTC(endDateStr),
      },
    },
    orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
  });
}

export async function getDailyTrendInRange(userId, startDateStr, endDateStr) {
  // Perform grouping and aggregation directly in PostgreSQL
  const rows = await prisma.$queryRaw`
    SELECT
      TO_CHAR("date", 'YYYY-MM-DD') AS "date",
      MAX("glucose_value")::int AS "highest",
      MIN("glucose_value")::int AS "lowest",
      ROUND(AVG("glucose_value")::numeric, 1)::float AS "average",
      COUNT(*)::int AS "count"
    FROM "glucose_readings"
    WHERE "user_id" = ${userId}::uuid
      AND "date" >= ${startDateStr}::date
      AND "date" <= ${endDateStr}::date
    GROUP BY "date"
    ORDER BY "date" ASC
  `;
  return rows;
}
