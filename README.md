# Team 5: Vehicle Rental (MERN Stack)

A full-stack Vehicle Rental app built with **MongoDB, Express, React.js, and Node.js**.

## Shared Skeleton & Branching Workflow

- `main`: Shared skeleton with folder structure, all Mongoose schemas (`User`, `Vehicle`, `Booking`), deterministic seed script, and stub auth middleware (`server/src/middleware/auth.js`).
- `feature/member1-auth-roles`: Member 1's branch implementing **F1 (Signup, Login, Logout)** and **F2 (Roles & Profile)** across backend & frontend, replacing the stub auth middleware in one place (`server/src/middleware/auth.js`).

## Deterministic Seed Data (Same on Every PC)

Run `npm run seed` inside `server/` to reset and populate the exact same database records on every teammate's PC:

- **1 Admin**:
  - Email: `admin@rental.com` | Phone: `01700000001` | Password: `Password123!` | Role: `admin`
- **3 Customers (Normal Users)**:
  - `rahim@rental.com` | Phone: `01711111111` | Password: `Password123!` | Role: `customer`
  - `karim@rental.com` | Phone: `01822222222` | Password: `Password123!` | Role: `customer`
  - `nusrat@rental.com` | Phone: `01933333333` | Password: `Password123!` | Role: `customer`
- **4 Vehicles** (2 Bikes, 2 Cars) and **2 Sample Bookings**.

## Setup

### 1. Server
```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

### 2. Client
```bash
cd client
npm install
npm run dev
```
