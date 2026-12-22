import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { TIME_SLOTS } from '../src/utils/constants.js';
import { getTodayDateString, parseDateStringToUTC, addDaysToDateString } from '../src/utils/dateUtils.js';

const prisma = new PrismaClient();

const DEMO_USER = {
  name: 'Demo User',
  email: 'demo@sweety.app',
  password: process.env.SEED_DEMO_PASSWORD || 'Demo@12345',
};

/**
 * Generates deterministic, medically realistic blood glucose values
 * across the previous two months and the current month up to today.
 */
function buildSampleReadings(userId, todayStr) {
  const [year, month] = todayStr.split('-').map(Number);

  // Start from the 1st day of two months prior so all report views are populated
  const startDateObj = new Date(Date.UTC(year, month - 3, 1));
  const startStr = startDateObj.toISOString().slice(0, 10);

  const readings = [];
  let cursor = startStr;
  let dayIndex = 0;

  while (cursor <= todayStr) {
    // Include realistic patterns: most days full 4 readings, occasional 2-3 readings,
    // and ensure today has 3 readings so the user can immediately test adding the 4th slot.
    const isToday = cursor === todayStr;
    const isSkippedDay = !isToday && dayIndex % 11 === 5;

    if (!isSkippedDay) {
      const slotWave = (slotIdx) => ((dayIndex * 7 + slotIdx * 13) % 21) - 10;

      const baseValues = [
        98 + Math.round(Math.sin(dayIndex / 4) * 12) + slotWave(0), // Morning (Fasting)
        138 + Math.round(Math.cos(dayIndex / 3) * 18) + slotWave(1), // After Breakfast
        132 + Math.round(Math.sin(dayIndex / 5) * 16) + slotWave(2), // After Lunch
        128 + Math.round(Math.cos(dayIndex / 4) * 14) + slotWave(3), // After Dinner
      ];

      // Occasional mild post-meal spikes or low mornings for realistic analytics
      if (dayIndex % 9 === 0) baseValues[1] += 36;
      if (dayIndex % 14 === 3) baseValues[0] -= 22;

      const slotsToSeed = isToday
        ? [0, 1, 2] // Leave "After Dinner" open today for easy interactive testing
        : dayIndex % 7 === 0
          ? [0, 2, 3]
          : dayIndex % 5 === 2
            ? [0, 1]
            : [0, 1, 2, 3];

      for (const slotIdx of slotsToSeed) {
        const clampedValue = Math.min(240, Math.max(64, Math.round(baseValues[slotIdx])));
        readings.push({
          userId,
          date: parseDateStringToUTC(cursor),
          timeSlot: TIME_SLOTS[slotIdx],
          glucoseValue: clampedValue,
        });
      }
    }

    cursor = addDaysToDateString(cursor, 1);
    dayIndex += 1;
  }

  return readings;
}

async function main() {
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);
  const passwordHash = await bcrypt.hash(DEMO_USER.password, saltRounds);

  const user = await prisma.user.upsert({
    where: { email: DEMO_USER.email },
    update: {
      name: DEMO_USER.name,
    },
    create: {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  const todayStr = getTodayDateString();
  const sampleReadings = buildSampleReadings(user.id, todayStr);

  // createMany with skipDuplicates guarantees idempotency across repeated runs
  const result = await prisma.glucoseReading.createMany({
    data: sampleReadings,
    skipDuplicates: true,
  });

  const totalCount = await prisma.glucoseReading.count({
    where: { userId: user.id },
  });

  console.log(`Seed complete for ${user.email} (${user.name}).`);
  console.log(`Inserted ${result.count} new reading(s); user now has ${totalCount} total reading(s).`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
