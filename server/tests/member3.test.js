const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../src/app');
const Booking = require('../src/models/Booking');
const { seedDatabase } = require('../src/seed/seed');
const { DEFAULT_SEED_PASSWORD, SEED_IDS } = require('../src/seed/seedData');

let mongoServer;

function offsetDateStr(daysFromToday) {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + daysFromToday));
  return d.toISOString().slice(0, 10);
}

async function loginAs(email) {
  const res = await request(app).post('/api/auth/login').send({
    email,
    password: DEFAULT_SEED_PASSWORD
  });
  assert.equal(res.status, 200);
  return res.body.token;
}

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

beforeEach(async () => {
  await seedDatabase();
});

describe('F5: Book a vehicle', () => {
  it('requires authentication to book a vehicle', async () => {
    const res = await request(app).post('/api/bookings').send({
      vehicleId: SEED_IDS.VEHICLE_2,
      start_date: offsetDateStr(1),
      end_date: offsetDateStr(1)
    });
    assert.equal(res.status, 401);
  });

  it('counts same-day booking (e.g., 5th to 5th) as 1 day and calculates total_price', async () => {
    const token = await loginAs('rahim@rental.com');
    const sameDay = offsetDateStr(2);

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2, // daily_rate: 900
        start_date: sameDay,
        end_date: sameDay
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.booking.total_price, 900);
    assert.equal(res.body.booking.status, 'booked');
  });

  it('allows up to 7 inclusive days and computes days * daily_rate', async () => {
    const token = await loginAs('rahim@rental.com');

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2, // daily_rate: 900
        start_date: offsetDateStr(1),
        end_date: offsetDateStr(7) // 1..7 inclusive = 7 days
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.booking.total_price, 7 * 900);
  });

  it('rejects start date in the past, end before start, and duration over 7 days', async () => {
    const token = await loginAs('rahim@rental.com');

    const pastRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(-1),
        end_date: offsetDateStr(1)
      });
    assert.equal(pastRes.status, 400);

    const reversedRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(3),
        end_date: offsetDateStr(2)
      });
    assert.equal(reversedRes.status, 400);

    const tooLongRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(1),
        end_date: offsetDateStr(8) // 8 inclusive days
      });
    assert.equal(tooLongRes.status, 400);
  });

  it('rejects booking an unavailable vehicle', async () => {
    const token = await loginAs('rahim@rental.com');

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_4, // available: false
        start_date: offsetDateStr(1),
        end_date: offsetDateStr(2)
      });
    assert.equal(res.status, 400);
  });

  it('rejects overlapping bookings for the same vehicle and allows adjacent non-overlapping dates', async () => {
    const rahimToken = await loginAs('rahim@rental.com');
    const karimToken = await loginAs('karim@rental.com');

    const firstRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${rahimToken}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(3),
        end_date: offsetDateStr(5)
      });
    assert.equal(firstRes.status, 201);

    // Partial/boundary overlap on day 5
    const overlapRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${karimToken}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(5),
        end_date: offsetDateStr(7)
      });
    assert.equal(overlapRes.status, 409);

    // Non-overlapping starting day 6
    const adjacentRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${karimToken}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(6),
        end_date: offsetDateStr(7)
      });
    assert.equal(adjacentRes.status, 201);
  });
});

describe('F6: Cancel a booking', () => {
  it('allows a customer to cancel their own booking before start_date and frees those dates', async () => {
    const rahimToken = await loginAs('rahim@rental.com');
    const karimToken = await loginAs('karim@rental.com');

    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${rahimToken}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(4),
        end_date: offsetDateStr(6)
      });
    assert.equal(createRes.status, 201);
    const bookingId = createRes.body.booking._id;

    const cancelRes = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${rahimToken}`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.booking.status, 'cancelled');

    // Dates should now be available again for another booking
    const rebookRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${karimToken}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(4),
        end_date: offsetDateStr(6)
      });
    assert.equal(rebookRes.status, 201);
  });

  it('forbids cancelling another customer booking', async () => {
    const rahimToken = await loginAs('rahim@rental.com');
    const karimToken = await loginAs('karim@rental.com');

    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${rahimToken}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(4),
        end_date: offsetDateStr(5)
      });
    assert.equal(createRes.status, 201);

    const cancelRes = await request(app)
      .patch(`/api/bookings/${createRes.body.booking._id}/cancel`)
      .set('Authorization', `Bearer ${karimToken}`);
    assert.equal(cancelRes.status, 403);
  });

  it('rejects cancelling a booking that has already started (today or earlier)', async () => {
    const rahimToken = await loginAs('rahim@rental.com');

    // Booking starting today
    const todayBookingRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${rahimToken}`)
      .send({
        vehicleId: SEED_IDS.VEHICLE_2,
        start_date: offsetDateStr(0),
        end_date: offsetDateStr(1)
      });
    assert.equal(todayBookingRes.status, 201);

    const cancelTodayRes = await request(app)
      .patch(`/api/bookings/${todayBookingRes.body.booking._id}/cancel`)
      .set('Authorization', `Bearer ${rahimToken}`);
    assert.equal(cancelTodayRes.status, 400);

    // Booking whose start_date is in the past
    const pastStarted = await Booking.create({
      user: SEED_IDS.CUSTOMER_1,
      vehicle: SEED_IDS.VEHICLE_3,
      start_date: new Date(`${offsetDateStr(-2)}T00:00:00.000Z`),
      end_date: new Date(`${offsetDateStr(1)}T00:00:00.000Z`),
      total_price: 14000,
      status: 'booked'
    });

    const cancelPastRes = await request(app)
      .patch(`/api/bookings/${pastStarted._id}/cancel`)
      .set('Authorization', `Bearer ${rahimToken}`);
    assert.equal(cancelPastRes.status, 400);
  });
});
