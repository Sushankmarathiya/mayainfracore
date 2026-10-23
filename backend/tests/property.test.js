const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../src/server');
const Property = require('../src/models/Property');

const TEST_DB = 'mongodb://127.0.0.1:27017/mayainfracore_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_DB);
  }
  await Property.deleteMany({});
  await Property.create({
    title: 'Test Villa in Bengaluru',
    description: 'Lovely test villa with private garden.',
    propertyType: 'Villa',
    listingType: 'Sale',
    status: 'Available',
    price: 15000000,
    location: {
      address: 'Test Road, Indiranagar',
      city: 'Bengaluru'
    },
    features: {
      bedrooms: 4,
      carpetAreaSqFt: 3000
    },
    isFeatured: true
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Property API Tests', () => {
  test('GET /api/properties - should return list of properties', async () => {
    const res = await request(app).get('/api/properties');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test('GET /api/properties?city=Bengaluru - should filter by city', async () => {
    const res = await request(app).get('/api/properties?city=Bengaluru');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].location.city).toBe('Bengaluru');
  });

  test('GET /api/properties/featured - should return featured properties', async () => {
    const res = await request(app).get('/api/properties/featured');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });
});

