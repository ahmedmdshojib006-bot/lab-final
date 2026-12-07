<<<<<<< HEAD
# Vehicle Rental — Member 2 (F3 + F4)

Stack: React (Vite), Node/Express, MongoDB/Mongoose.

## Features
- F3: Admin-only vehicle create, list, update, availability toggle, delete.
- Delete is blocked when the vehicle has a non-cancelled booking whose `end_date` is today or later.
- F4: Customer browse/filter by Bike/Car, maximum daily rate, and optional date range.
- Unavailable vehicles are always hidden. Date-range search excludes any vehicle with an overlapping non-cancelled booking.
- Date ranges are inclusive, matching the exam rule that 5th-to-5th counts as 1 day.

## Run
1. `cd server && npm install`
2. Copy `.env.example` to `.env`, set `MONGO_URI` and `JWT_SECRET`.
3. `npm run dev`
4. In another terminal: `cd client && npm install && npm run dev`

Frontend expects backend at `http://localhost:5000`. Set `VITE_API_URL` if needed.

## Login integration
The API middleware reads a Bearer JWT and expects its payload to contain:
`{ id: "...", role: "admin" | "customer" }`.
If Member 1 already has an auth middleware, replace `server/middleware/auth.js` with their middleware and keep `requireAdmin`.

## API
- `GET /api/vehicles?type=Bike&maxRate=500&startDate=2026-12-10&endDate=2026-12-12`
- `GET /api/vehicles/admin` (admin)
- `POST /api/vehicles` (admin)
- `PATCH /api/vehicles/:id` (admin)
- `PATCH /api/vehicles/:id/availability` (admin)
- `DELETE /api/vehicles/:id` (admin)

Booking collection expected fields: `vehicle` (ObjectId), `start_date`, `end_date`, `status`.
Cancelled bookings use `status: "cancelled"`. All other statuses block overlap/deletion.


## Admin login (seed account)
After configuring `.env` and starting MongoDB, in `server` run:
`npm install`
`npm run seed`

Then start the API with `npm run dev`. In the React app choose **Admin Login**:
- Email: `admin@gmail.com`
- Password: `Admin@12345`

Change this demo password before using the app beyond local testing. The login endpoint is `POST /api/auth/login`; it returns a JWT compatible with the vehicle admin middleware.
=======
# lab-final
>>>>>>> fa43d9fc187844dc0204f43814d102c382c01a2d
