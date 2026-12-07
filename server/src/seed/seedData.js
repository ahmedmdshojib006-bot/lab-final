const bcrypt = require('bcryptjs');

// Fixed salt so seeded password hashes are byte-for-byte identical on every PC.
const FIXED_SEED_SALT = '$2a$10$CwTycUXWue0Thq9StjUM0u';
const DEFAULT_SEED_PASSWORD = 'Password123!';
const SEED_PASSWORD_HASH = bcrypt.hashSync(DEFAULT_SEED_PASSWORD, FIXED_SEED_SALT);

const SEED_IDS = {
  ADMIN_USER: '660000000000000000000001',
  CUSTOMER_1: '660000000000000000000002',
  CUSTOMER_2: '660000000000000000000003',
  CUSTOMER_3: '660000000000000000000004',
  VEHICLE_1: '660000000000000000000101',
  VEHICLE_2: '660000000000000000000102',
  VEHICLE_3: '660000000000000000000103',
  VEHICLE_4: '660000000000000000000104',
  BOOKING_1: '660000000000000000000201',
  BOOKING_2: '660000000000000000000202'
};

// 1 Admin + 3 Customers (Normal Users)
const seedUsers = [
  {
    _id: SEED_IDS.ADMIN_USER,
    name: 'Admin User',
    email: 'admin@rental.com',
    phone: '01700000001',
    password: SEED_PASSWORD_HASH,
    role: 'admin'
  },
  {
    _id: SEED_IDS.CUSTOMER_1,
    name: 'Rahim Ahmed',
    email: 'rahim@rental.com',
    phone: '01711111111',
    password: SEED_PASSWORD_HASH,
    role: 'customer'
  },
  {
    _id: SEED_IDS.CUSTOMER_2,
    name: 'Karim Hasan',
    email: 'karim@rental.com',
    phone: '01822222222',
    password: SEED_PASSWORD_HASH,
    role: 'customer'
  },
  {
    _id: SEED_IDS.CUSTOMER_3,
    name: 'Nusrat Jahan',
    email: 'nusrat@rental.com',
    phone: '01933333333',
    password: SEED_PASSWORD_HASH,
    role: 'customer'
  }
];

const seedVehicles = [
  {
    _id: SEED_IDS.VEHICLE_1,
    name: 'Yamaha R15 V4',
    type: 'Bike',
    daily_rate: 1200,
    available: true
  },
  {
    _id: SEED_IDS.VEHICLE_2,
    name: 'Honda Hornet 2.0',
    type: 'Bike',
    daily_rate: 900,
    available: true
  },
  {
    _id: SEED_IDS.VEHICLE_3,
    name: 'Toyota Corolla Axio',
    type: 'Car',
    daily_rate: 3500,
    available: true
  },
  {
    _id: SEED_IDS.VEHICLE_4,
    name: 'Honda Civic RS',
    type: 'Car',
    daily_rate: 5000,
    available: false
  }
];

const seedBookings = [
  {
    _id: SEED_IDS.BOOKING_1,
    user: SEED_IDS.CUSTOMER_1,
    vehicle: SEED_IDS.VEHICLE_1,
    start_date: new Date('2026-12-20T00:00:00.000Z'),
    end_date: new Date('2026-12-22T00:00:00.000Z'),
    total_price: 3600,
    status: 'booked',
    returned_at: null,
    late_fee: 0
  },
  {
    _id: SEED_IDS.BOOKING_2,
    user: SEED_IDS.CUSTOMER_2,
    vehicle: SEED_IDS.VEHICLE_3,
    start_date: new Date('2026-11-10T00:00:00.000Z'),
    end_date: new Date('2026-11-11T00:00:00.000Z'),
    total_price: 7000,
    status: 'returned',
    returned_at: new Date('2026-11-11T18:00:00.000Z'),
    late_fee: 0
  }
];

module.exports = {
  DEFAULT_SEED_PASSWORD,
  SEED_IDS,
  seedUsers,
  seedVehicles,
  seedBookings
};
