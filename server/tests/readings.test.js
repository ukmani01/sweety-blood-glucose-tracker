import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma, disconnectDatabase } from '../src/config/prisma.js';
import { getTodayDateString, addDaysToDateString } from '../src/utils/dateUtils.js';
import { TIME_SLOTS, ERROR_MESSAGES } from '../src/utils/constants.js';

async function registerAndGetToken(email, name = 'Test User') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'StrongPassword@1',
  });
  return { token: res.body.data.token, user: res.body.data.user };
}

describe('Blood Glucose Readings API (/api/readings)', () => {
  const today = getTodayDateString();
  const yesterday = addDaysToDateString(today, -1);
  const tomorrow = addDaysToDateString(today, 1);
  let tokenA;
  let tokenB;

  beforeEach(async () => {
    await prisma.glucoseReading.deleteMany();
    await prisma.user.deleteMany();
    ({ token: tokenA } = await registerAndGetToken('usera@sweety.app', 'User A'));
    ({ token: tokenB } = await registerAndGetToken('userb@sweety.app', 'User B'));
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('creates a valid glucose reading and returns YYYY-MM-DD date', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        date: today,
        timeSlot: TIME_SLOTS[0],
        glucoseValue: 105,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.reading.date).toBe(today);
    expect(res.body.data.reading.timeSlot).toBe('Morning (Fasting)');
    expect(res.body.data.reading.glucoseValue).toBe(105);
  });

  it('rejects empty glucose value with exact validation message', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        date: today,
        timeSlot: TIME_SLOTS[0],
        glucoseValue: '',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(ERROR_MESSAGES.EMPTY_GLUCOSE);
  });

  it('rejects values below 40 and above 600', async () => {
    const lowRes = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, timeSlot: TIME_SLOTS[0], glucoseValue: 39 });

    expect(lowRes.status).toBe(400);
    expect(lowRes.body.message).toBe(ERROR_MESSAGES.GLUCOSE_RANGE);

    const highRes = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, timeSlot: TIME_SLOTS[0], glucoseValue: 601 });

    expect(highRes.status).toBe(400);
    expect(highRes.body.message).toBe(ERROR_MESSAGES.GLUCOSE_RANGE);
  });

  it('rejects invalid time slots', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, timeSlot: 'Midnight Snack', glucoseValue: 120 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(ERROR_MESSAGES.INVALID_SLOT);
  });

  it('rejects duplicate slot on the same date', async () => {
    await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, timeSlot: 'Morning (Fasting)', glucoseValue: 95 });

    const dup = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, timeSlot: 'Morning (Fasting)', glucoseValue: 102 });

    expect(dup.status).toBe(409);
    expect(dup.body.message).toBe(ERROR_MESSAGES.duplicateSlot('Morning (Fasting)'));
  });

  it('rejects a fifth reading on the same date', async () => {
    for (let i = 0; i < 4; i += 1) {
      const created = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ date: yesterday, timeSlot: TIME_SLOTS[i], glucoseValue: 100 + i * 10 });
      expect(created.status).toBe(201);
    }

    const fifth = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: yesterday, timeSlot: TIME_SLOTS[0], glucoseValue: 145 });

    expect(fifth.status).toBe(409);
    expect(fifth.body.message).toBe(ERROR_MESSAGES.MAX_READINGS_PER_DAY);
  });

  it('rejects future dates', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: tomorrow, timeSlot: TIME_SLOTS[0], glucoseValue: 110 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(ERROR_MESSAGES.FUTURE_DATE);
  });

  it('prevents cross-user read, update, and delete access', async () => {
    const created = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, timeSlot: TIME_SLOTS[0], glucoseValue: 112 });

    const readingId = created.body.data.reading.id;

    const getForeign = await request(app)
      .get(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(getForeign.status).toBe(404);

    const updateForeign = await request(app)
      .put(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ glucoseValue: 200 });
    expect(updateForeign.status).toBe(404);

    const deleteForeign = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(deleteForeign.status).toBe(404);

    // Confirm User A's reading remained untouched
    const verifyOwner = await request(app)
      .get(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(verifyOwner.status).toBe(200);
    expect(verifyOwner.body.data.reading.glucoseValue).toBe(112);
  });

  it('updates and deletes an owned reading', async () => {
    const created = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, timeSlot: TIME_SLOTS[0], glucoseValue: 100 });

    const id = created.body.data.reading.id;

    const updated = await request(app)
      .put(`/api/readings/${id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ glucoseValue: 118, timeSlot: TIME_SLOTS[1] });

    expect(updated.status).toBe(200);
    expect(updated.body.data.reading.glucoseValue).toBe(118);
    expect(updated.body.data.reading.timeSlot).toBe(TIME_SLOTS[1]);

    const deleted = await request(app)
      .delete(`/api/readings/${id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(deleted.status).toBe(200);

    const missing = await request(app)
      .get(`/api/readings/${id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(missing.status).toBe(404);
  });
});
