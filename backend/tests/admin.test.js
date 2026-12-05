const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../src/server');
const Admin = require('../src/models/Admin');
const Property = require('../src/models/Property');
const ActivityLog = require('../src/models/ActivityLog');
const { generateToken } = require('../src/utils/tokenUtils');

const TEST_DB = 'mongodb://127.0.0.1:27017/mayainfracore_test';

let adminToken = '';
let adminUser = null;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_DB);
  }
  await Admin.deleteMany({});
  await ActivityLog.deleteMany({});

  adminUser = await Admin.create({
    name: 'Admin Tester',
    email: 'tester@mayainfracore.com',
    phone: '+919876599999',
    password: 'Password123',
    role: 'admin',
    status: 'active'
  });

  adminToken = generateToken({
    id: adminUser._id,
    email: adminUser.email,
    role: adminUser.role,
    name: adminUser.name
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Admin Module & Activity Log Tests', () => {
  test('GET /api/admin/dashboard - should return dashboard metrics with admin token', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalProperties).toBeDefined();
  });

  test('POST /api/properties - should create property and write ActivityLog', async () => {
    const newPropertyData = {
      title: 'Admin Created Penthouse in Pune',
      description: 'Stunning penthouse with panoramic cityscape views.',
      propertyType: 'Penthouse',
      listingType: 'Sale',
      status: 'Available',
      price: 21000000,
      location: {
        address: 'Kalyani Nagar',
        city: 'Pune'
      },
      features: {
        bedrooms: 4,
        carpetAreaSqFt: 3200
      }
    };

    const res = await request(app)
      .post('/api/properties')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newPropertyData);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe(newPropertyData.title);

    // Verify ActivityLog was generated for Main Admin audit
    const log = await ActivityLog.findOne({ action: 'PROPERTY_CREATE', entityId: res.body.data._id });
    expect(log).not.toBeNull();
    expect(log.adminName).toBe(adminUser.name);
  });

  test('GET /api/user/profile - should reject admin token with 403 instead of crashing', async () => {
    const res = await request(app)
      .get('/api/user/profile')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('Chatbot & Notification endpoints - should return bot recommendations and support mark-read', async () => {
    const botRes = await request(app)
      .post('/api/chat/bot')
      .send({
        conversationId: 'bot_guest_test_1',
        message: 'Show penthouses in Pune'
      });

    expect(botRes.status).toBe(201);
    expect(botRes.body.success).toBe(true);
    expect(botRes.body.data.botMessage.senderType).toBe('bot');
    expect(botRes.body.data.botMessage.recommendations.length).toBeGreaterThanOrEqual(1);
    expect(botRes.body.data.botMessage.quickReplies.length).toBeGreaterThanOrEqual(1);

    const historyRes = await request(app).get('/api/chat/messages/bot_guest_test_1');
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.data.length).toBe(2);

    const clearRes = await request(app).delete('/api/chat/messages/bot_guest_test_1');
    expect(clearRes.status).toBe(200);
    expect(clearRes.body.success).toBe(true);

    const notifReadAll = await request(app)
      .put('/api/notifications/read-all')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(notifReadAll.status).toBe(200);
    expect(notifReadAll.body.success).toBe(true);
  });
});

