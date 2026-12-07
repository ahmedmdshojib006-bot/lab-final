const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../src/app');
const User = require('../src/models/User');
const Vehicle = require('../src/models/Vehicle');
const Booking = require('../src/models/Booking');
const { seedDatabase } = require('../src/seed/seed');
const { DEFAULT_SEED_PASSWORD, SEED_IDS } = require('../src/seed/seedData');

let mongoServer;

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

describe('Shared Seed Script', () => {
  it('seeds exactly 1 admin, 3 customers, 4 vehicles, and 2 bookings deterministically', async () => {
    const users = await User.find().sort({ _id: 1 });
    const admins = users.filter((u) => u.role === 'admin');
    const customers = users.filter((u) => u.role === 'customer');

    assert.equal(users.length, 4);
    assert.equal(admins.length, 1);
    assert.equal(customers.length, 3);
    assert.equal(admins[0].email, 'admin@rental.com');
    assert.equal(await Vehicle.countDocuments(), 4);
    assert.equal(await Booking.countDocuments(), 2);
  });
});

describe('F1: Signup, Login, and Logout', () => {
  it('registers a valid customer with hashed password and ignores role override', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Sakib Al Hasan',
      email: 'sakib@rental.com',
      phone: '01755555555',
      password: 'Password123!',
      role: 'admin'
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, 'sakib@rental.com');
    assert.equal(res.body.user.role, 'customer');
    assert.equal(res.body.user.password, undefined);

    const dbUser = await User.findOne({ email: 'sakib@rental.com' }).select('+password');
    assert.ok(dbUser.password.startsWith('$2'));
    assert.notEqual(dbUser.password, 'Password123!');
  });

  it('rejects invalid phone number, short password, and duplicate email', async () => {
    const badPhone = await request(app).post('/api/auth/register').send({
      name: 'Bad Phone',
      email: 'badphone@rental.com',
      phone: '02711111111',
      password: 'Password123!'
    });
    assert.equal(badPhone.status, 400);

    const shortPhone = await request(app).post('/api/auth/register').send({
      name: 'Short Phone',
      email: 'shortphone@rental.com',
      phone: '017111',
      password: 'Password123!'
    });
    assert.equal(shortPhone.status, 400);

    const shortPassword = await request(app).post('/api/auth/register').send({
      name: 'Short Pass',
      email: 'shortpass@rental.com',
      phone: '01712345678',
      password: 'short'
    });
    assert.equal(shortPassword.status, 400);

    const dupEmail = await request(app).post('/api/auth/register').send({
      name: 'Dup User',
      email: 'rahim@rental.com',
      phone: '01712345678',
      password: 'Password123!'
    });
    assert.equal(dupEmail.status, 409);
  });

  it('logs in with JWT and ends the session upon logout', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'rahim@rental.com',
      password: DEFAULT_SEED_PASSWORD
    });

    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);
    assert.equal(loginRes.body.user.role, 'customer');

    const token = loginRes.body.token;

    const meBeforeLogout = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(meBeforeLogout.status, 200);
    assert.equal(meBeforeLogout.body.user.email, 'rahim@rental.com');

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(logoutRes.status, 200);

    const meAfterLogout = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(meAfterLogout.status, 401);
  });
});

describe('F2: Roles and Profile', () => {
  it('allows customer to update name and phone, ignoring email and role in request', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'rahim@rental.com',
      password: DEFAULT_SEED_PASSWORD
    });
    const token = loginRes.body.token;

    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Rahim Updated',
        phone: '01799999999',
        email: 'hacked@rental.com',
        role: 'admin'
      });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.user.name, 'Rahim Updated');
    assert.equal(updateRes.body.user.phone, '01799999999');
    assert.equal(updateRes.body.user.email, 'rahim@rental.com');
    assert.equal(updateRes.body.user.role, 'customer');
  });

  it('returns 403 on vehicle management routes for customers and allows admin past role guard', async () => {
    const custLogin = await request(app).post('/api/auth/login').send({
      email: 'rahim@rental.com',
      password: DEFAULT_SEED_PASSWORD
    });
    const custToken = custLogin.body.token;

    const postAsCustomer = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${custToken}`)
      .send({ name: 'Test Bike', type: 'Bike', daily_rate: 500 });
    assert.equal(postAsCustomer.status, 403);

    const putAsCustomer = await request(app)
      .put(`/api/vehicles/${SEED_IDS.VEHICLE_1}`)
      .set('Authorization', `Bearer ${custToken}`)
      .send({ daily_rate: 1500 });
    assert.equal(putAsCustomer.status, 403);

    const deleteAsCustomer = await request(app)
      .delete(`/api/vehicles/${SEED_IDS.VEHICLE_1}`)
      .set('Authorization', `Bearer ${custToken}`);
    assert.equal(deleteAsCustomer.status, 403);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@rental.com',
      password: DEFAULT_SEED_PASSWORD
    });
    const adminToken = adminLogin.body.token;

    const postAsAdmin = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test Bike', type: 'Bike', daily_rate: 500 });
    // Passes auth + requireRole('admin') (returns 501 stub until Member 2 implements F3)
    assert.notEqual(postAsAdmin.status, 401);
    assert.notEqual(postAsAdmin.status, 403);
  });
});
