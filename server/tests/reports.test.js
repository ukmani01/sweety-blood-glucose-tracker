import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma, disconnectDatabase } from '../src/config/prisma.js';
import { getPreviousMonthRange } from '../src/utils/dateUtils.js';

async function createUserAndLogin() {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Report User',
    email: 'reports@sweety.app',
    password: 'StrongPassword@1',
  });
  return res.body.data.token;
}

describe('Reports API (/api/reports)', () => {
  const selectedDate = '2025-05-15';
  let token;

  beforeEach(async () => {
    await prisma.glucoseReading.deleteMany();
    await prisma.user.deleteMany();
    token = await createUserAndLogin();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('returns an accurate daily report with average rounded to 1 decimal', async () => {
    const entries = [
      { date: selectedDate, timeSlot: 'Morning (Fasting)', glucoseValue: 90 },
      { date: selectedDate, timeSlot: 'After Breakfast', glucoseValue: 140 },
      { date: selectedDate, timeSlot: 'After Lunch', glucoseValue: 121 },
    ];

    for (const entry of entries) {
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send(entry);
    }

    const res = await request(app)
      .get(`/api/reports/daily?date=${selectedDate}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    const { report } = res.body.data;
    expect(report.totalReadings).toBe(3);
    expect(report.highestReading).toBe(140);
    expect(report.lowestReading).toBe(90);
    expect(report.averageReading).toBe(117);
    expect(report.isEmpty).toBe(false);
    expect(report.readings).toHaveLength(3);
  });

  it('computes month-to-date report through selectedDate inclusive', async () => {
    const entries = [
      { date: '2025-05-01', timeSlot: 'Morning (Fasting)', glucoseValue: 95 },
      { date: '2025-05-10', timeSlot: 'After Lunch', glucoseValue: 150 },
      { date: '2025-05-15', timeSlot: 'After Dinner', glucoseValue: 112 },
      // After selectedDate -> must be excluded from MTD report
      { date: '2025-05-20', timeSlot: 'Morning (Fasting)', glucoseValue: 220 },
    ];

    for (const entry of entries) {
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send(entry);
    }

    const res = await request(app)
      .get(`/api/reports/month-to-date?date=${selectedDate}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    const { report } = res.body.data;
    expect(report.startDate).toBe('2025-05-01');
    expect(report.endDate).toBe('2025-05-15');
    expect(report.totalReadings).toBe(3);
    expect(report.highestReading).toBe(150);
    expect(report.lowestReading).toBe(95);
    expect(report.averageReading).toBe(119); // (95+150+112)/3 = 119.0
  });

  it('computes previous calendar month report accurately', async () => {
    const prev = getPreviousMonthRange(selectedDate);
    const entries = [
      { date: prev.startDate, timeSlot: 'Morning (Fasting)', glucoseValue: 88 },
      { date: prev.endDate, timeSlot: 'After Breakfast', glucoseValue: 145 },
      { date: '2025-04-12', timeSlot: 'After Lunch', glucoseValue: 119 },
      // Current month reading -> excluded from previous month report
      { date: selectedDate, timeSlot: 'Morning (Fasting)', glucoseValue: 300 },
    ];

    for (const entry of entries) {
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send(entry);
    }

    const res = await request(app)
      .get(`/api/reports/monthly?date=${selectedDate}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    const { report } = res.body.data;
    expect(report.startDate).toBe('2025-04-01');
    expect(report.endDate).toBe('2025-04-30');
    expect(report.totalReadings).toBe(3);
    expect(report.highestReading).toBe(145);
    expect(report.lowestReading).toBe(88);
    expect(report.averageReading).toBe(117.3); // (88+145+119)/3 = 117.333...
  });

  it('returns friendly empty report when no readings exist', async () => {
    const res = await request(app)
      .get('/api/reports/daily?date=2025-01-01')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    const { report } = res.body.data;
    expect(report.isEmpty).toBe(true);
    expect(report.totalReadings).toBe(0);
    expect(report.highestReading).toBeNull();
    expect(report.lowestReading).toBeNull();
    expect(report.averageReading).toBeNull();
    expect(report.readings).toEqual([]);
    expect(report.message).toMatch(/No glucose readings recorded/i);
  });
});
