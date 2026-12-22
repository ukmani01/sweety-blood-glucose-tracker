import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma, disconnectDatabase } from '../src/config/prisma.js';

const testUser = {
  name: 'Alice Tester',
  email: 'alice.auth.test@sweety.app',
  password: 'StrongPassword@1',
};

describe('Authentication API (/api/auth)', () => {
  beforeEach(async () => {
    await prisma.glucoseReading.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('registers a new user and never exposes passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(testUser.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send(testUser);
    const res = await request(app).post('/api/auth/register').send({
      ...testUser,
      name: 'Duplicate Alice',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already exists/i);
  });

  it('logs in an existing user with valid credentials', async () => {
    await request(app).post('/api/auth/register').send(testUser);

    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email.toUpperCase(),
      password: testUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('rejects login with an incorrect password with 401', async () => {
    await request(app).post('/api/auth/register').send(testUser);

    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: 'WrongPassword@99',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid email or password.');
  });

  it('returns current user on GET /api/auth/me with valid Bearer token', async () => {
    const reg = await request(app).post('/api/auth/register').send(testUser);
    const token = reg.body.data.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(testUser.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('rejects unauthorized requests without token or with malformed token', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-real-jwt');
    expect(badToken.status).toBe(401);

    const readingsNoToken = await request(app).get('/api/readings');
    expect(readingsNoToken.status).toBe(401);
  });
});
