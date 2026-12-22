import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import {
  ERROR_MESSAGES,
  MAX_READINGS_PER_DAY,
  TIME_SLOT_ORDER,
} from '../utils/constants.js';
import {
  formatUTCDateToString,
  getMonthRange,
} from '../utils/dateUtils.js';
import {
  countReadingsForUserDate,
  createReadingTx,
  deleteReadingByIdAndUser,
  findDuplicateSlot,
  findReadingByIdAndUser,
  findReadingsPaginated,
  lockUserForReadingMutation,
  serializeReading,
  updateReadingTx,
} from '../repositories/reading.repository.js';

function sortReadingsBySlot(readings) {
  return [...readings].sort((a, b) => {
    const orderA = TIME_SLOT_ORDER[a.timeSlot] ?? 99;
    const orderB = TIME_SLOT_ORDER[b.timeSlot] ?? 99;
    return orderA - orderB;
  });
}

export async function createReading(userId, { date, timeSlot, glucoseValue }) {
  try {
    const created = await prisma.$transaction(async (tx) => {
      // Serialize writes per user to eliminate race conditions on the 4/day & duplicate-slot rules
      await lockUserForReadingMutation(tx, userId);

      // Check the 4-readings-per-day cap first so submitting a 5th reading on a full day
      // returns the daily-limit message even when using one of the 4 valid time slots.
      const dayCount = await countReadingsForUserDate(tx, userId, date);
      if (dayCount >= MAX_READINGS_PER_DAY) {
        throw new ApiError(409, ERROR_MESSAGES.MAX_READINGS_PER_DAY);
      }

      const duplicate = await findDuplicateSlot(tx, userId, date, timeSlot);
      if (duplicate) {
        throw new ApiError(409, ERROR_MESSAGES.duplicateSlot(timeSlot));
      }

      return createReadingTx(tx, {
        userId,
        dateStr: date,
        timeSlot,
        glucoseValue,
      });
    });

    return serializeReading(created);
  } catch (err) {
    if (err?.code === 'P2002') {
      throw new ApiError(409, ERROR_MESSAGES.duplicateSlot(timeSlot));
    }
    throw err;
  }
}

export async function listReadings(userId, { date, month, sortBy, sortOrder, page, limit }) {
  let startDate = null;
  let endDate = null;

  if (!date && month) {
    const range = getMonthRange(month);
    startDate = range.startDate;
    endDate = range.endDate;
  }

  const { rows, total } = await findReadingsPaginated({
    userId,
    dateFilter: date || null,
    startDate,
    endDate,
    sortBy,
    sortOrder,
    page,
    limit,
  });

  const serialized = rows.map(serializeReading);
  // When filtering a single date, present slots in canonical morning-to-night order
  const readings = date && sortBy === 'date' ? sortReadingsBySlot(serialized) : serialized;

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    readings,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

export async function getReadingById(userId, readingId) {
  const reading = await findReadingByIdAndUser(readingId, userId);
  if (!reading) {
    // Returning 404 for both missing and foreign IDs prevents resource enumeration
    throw new ApiError(404, 'Reading not found.');
  }
  return serializeReading(reading);
}

export async function updateReading(userId, readingId, updates) {
  let targetSlotForError = updates.timeSlot;

  try {
    const updated = await prisma.$transaction(async (tx) => {
      await lockUserForReadingMutation(tx, userId);

      const existing = await findReadingByIdAndUser(readingId, userId, tx);
      if (!existing) {
        throw new ApiError(404, 'Reading not found.');
      }

      const existingDateStr = formatUTCDateToString(existing.date);
      const nextDateStr = updates.date ?? existingDateStr;
      const nextTimeSlot = updates.timeSlot ?? existing.timeSlot;
      const nextGlucoseValue = updates.glucoseValue ?? existing.glucoseValue;
      targetSlotForError = nextTimeSlot;

      const dateChanged = nextDateStr !== existingDateStr;
      const slotChanged = nextTimeSlot !== existing.timeSlot;

      if (dateChanged) {
        const targetDayCount = await countReadingsForUserDate(tx, userId, nextDateStr, existing.id);
        if (targetDayCount >= MAX_READINGS_PER_DAY) {
          throw new ApiError(409, ERROR_MESSAGES.MAX_READINGS_PER_DAY);
        }
      }

      if (dateChanged || slotChanged) {
        const duplicate = await findDuplicateSlot(tx, userId, nextDateStr, nextTimeSlot, existing.id);
        if (duplicate) {
          throw new ApiError(409, ERROR_MESSAGES.duplicateSlot(nextTimeSlot));
        }
      }

      return updateReadingTx(tx, existing.id, {
        dateStr: nextDateStr,
        timeSlot: nextTimeSlot,
        glucoseValue: nextGlucoseValue,
      });
    });

    return serializeReading(updated);
  } catch (err) {
    if (err?.code === 'P2002') {
      throw new ApiError(409, ERROR_MESSAGES.duplicateSlot(targetSlotForError));
    }
    throw err;
  }
}

export async function deleteReading(userId, readingId) {
  const result = await deleteReadingByIdAndUser(readingId, userId);
  if (result.count === 0) {
    throw new ApiError(404, 'Reading not found.');
  }
  return { id: readingId };
}
