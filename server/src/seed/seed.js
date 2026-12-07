require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { seedUsers, seedVehicles, seedBookings, DEFAULT_SEED_PASSWORD } = require('./seedData');

async function seedDatabase() {
  // Clear collections in deterministic order so all teammates get identical state.
  if (mongoose.connection.models.Session) {
    await mongoose.connection.models.Session.deleteMany({});
  }
  await Booking.deleteMany({});
  await Vehicle.deleteMany({});
  await User.deleteMany({});

  const users = await User.insertMany(seedUsers);
  const vehicles = await Vehicle.insertMany(seedVehicles);
  const bookings = await Booking.insertMany(seedBookings);

  return { users, vehicles, bookings };
}

async function runCli() {
  try {
    await connectDB();
    const { users, vehicles, bookings } = await seedDatabase();
    console.log('Seed completed successfully!');
    console.log(`- Users created: ${users.length} (1 admin, 3 customers; password: ${DEFAULT_SEED_PASSWORD})`);
    users.forEach((u) => {
      console.log(`  [${u.role}] ${u.name} | ${u.email} | ${u.phone} | _id=${u._id}`);
    });
    console.log(`- Vehicles created: ${vehicles.length}`);
    console.log(`- Bookings created: ${bookings.length}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.connection.close().catch(() => {});
    process.exit(1);
  }
}

if (require.main === module) {
  runCli();
}

module.exports = { seedDatabase };
