const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../src/server');
const User = require('../src/models/User');
const Admin = require('../src/models/Admin');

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

describe('Authentication API Tests', () => {
  const testPhone = '+919999888877';

  test('POST /api/auth/send-otp - should generate and send OTP for valid phone', async () => {
    const res = await request(app)
      .post('/api/auth/send-otp')
      .send({ phone: testPhone });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.otp).toBeDefined();
  });

  test('POST /api/auth/verify-otp - should authenticate with correct OTP', async () => {
    // In dev/test mode, verifyOTP also accepts demo OTP 123456
    const res = await request(app)
      .post('/api/auth/verify-otp')
      .send({
        phone: testPhone,
        otp: '123456',
        name: 'Test Buyer'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.phone).toBe(testPhone);
  });

  test('POST /api/auth/verify-otp - should reject invalid OTP', async () => {
    const res = await request(app)
      .post('/api/auth/verify-otp')
      .send({
        phone: testPhone,
        otp: '000000'
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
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

