import mongoose from 'mongoose';
import request from 'supertest';
import app from './src/app.js';
import User from './src/models/User.js';
import Session from './src/models/Session.js';
import RefreshToken from './src/models/RefreshToken.js';
import config from './src/config/env.js';

describe('CCMS Authentication & Session Lifecycle Test Suite', () => {
  let mongoServer;
  let testUser;
  let testUserPassword = 'SecurePassword123!';

  beforeAll(async () => {
    await mongoose.connect(config.mongoUri);

    // Create test user
    await User.deleteMany({ email: 'testauth@ccms.edu' });
    testUser = await User.create({
      email: 'testauth@ccms.edu',
      password: testUserPassword,
      role: 'student',
      accountStatus: 'active',
      activatedAt: new Date(),
    });
  });

  afterAll(async () => {
    await User.deleteMany({ email: 'testauth@ccms.edu' });
    await Session.deleteMany({ userId: testUser._id });
    await RefreshToken.deleteMany({ userId: testUser._id });
    await mongoose.connection.close();
  });

  test('TEST-01: Successful login creates session and cookie', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies.some(c => c.includes('refreshToken='))).toBe(true);
  });

  test('TEST-02: Successful refresh token rotation', async () => {
    // Login first to get cookie
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    const cookie = loginRes.headers['set-cookie'];

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.success).toBe(true);
    expect(refreshRes.body.data.accessToken).toBeDefined();
  });

  test('TEST-03: Token reuse detection revokes family and session', async () => {
    // Login
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    const cookie = loginRes.headers['set-cookie'];

    // First refresh (R1 -> R2)
    const refresh1 = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie);

    expect(refresh1.status).toBe(200);
    const newCookie = refresh1.headers['set-cookie'];

    // Replay R1 (Stolen token reuse)
    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie);

    expect(reuseRes.status).toBe(401);
    expect(reuseRes.body.message).toContain('Token reuse detected');

    // Subsequent refresh with R2 should now fail because session was revoked
    const refreshR2 = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', newCookie);

    expect(refreshR2.status).toBe(401);
  });

  test('TEST-04: Logout revokes session and clears cookie', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testauth@ccms.edu',
        password: testUserPassword,
      });

    const cookie = loginRes.headers['set-cookie'];

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie);

    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.success).toBe(true);
  });
});
