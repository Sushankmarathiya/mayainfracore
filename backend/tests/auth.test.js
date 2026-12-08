const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../src/server');
const User = require('../src/models/User');
const Admin = require('../src/models/Admin');
const smsService = require('../src/services/smsService');

const TEST_DB = 'mongodb://127.0.0.1:27017/mayainfracore_test';

beforeAll(async () => {
  await mongoose.connect(TEST_DB);
  await User.deleteMany({});
  await Admin.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Authentication API Tests (Real OTP Security)', () => {
  const testPhone = '+919999888877';
  let capturedOtp = '';

  test('POST /api/auth/send-otp - dispatches real 6-digit OTP without leaking it in HTTP JSON', async () => {
    const spy = jest.spyOn(smsService, 'sendOTP').mockImplementation(async (phone, otp) => {
      capturedOtp = otp;
      return { success: true, provider: 'test-spy' };
    });

    const res = await request(app)
      .post('/api/auth/send-otp')
      .send({ phone: testPhone });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.otp).toBeUndefined();
    expect(capturedOtp).toMatch(/^\d{6}$/);

    // Verify OTP is stored hashed, not plaintext
    const dbUser = await User.findOne({ phone: testPhone }).select('+otp.code');
    expect(dbUser.otp.code).toBeDefined();
    expect(dbUser.otp.code).not.toBe(capturedOtp);

    spy.mockRestore();
  });

  test('POST /api/auth/verify-otp - should reject hardcoded 123456 demo bypass when not matched', async () => {
    if (capturedOtp === '123456') capturedOtp = '654321';
    const res = await request(app)
      .post('/api/auth/verify-otp')
      .send({
        phone: testPhone,
        otp: '123456'
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/verify-otp - should authenticate with the real generated OTP', async () => {
    const res = await request(app)
      .post('/api/auth/verify-otp')
      .send({
        phone: testPhone,
        otp: capturedOtp,
        name: 'Real Client'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.phone).toBe(testPhone);
    expect(res.body.user.name).toBe('Real Client');
  });

  test('POST /api/auth/admin-login - should authenticate admin with valid credentials', async () => {
    await Admin.create({
      name: 'System Admin',
      email: 'testadmin@mayainfracore.com',
      phone: '+919999000011',
      password: 'AdminPassword123',
      role: 'main_admin'
    });

    const res = await request(app)
      .post('/api/auth/admin-login')
      .send({
        email: 'testadmin@mayainfracore.com',
        password: 'AdminPassword123'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.admin.role).toBe('main_admin');
  });
});
