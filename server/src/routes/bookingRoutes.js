const express = require('express');
const { authenticate } = require('../middleware/auth');
const { createBooking, getMyBookings, cancelBooking } = require('../controllers/bookingController');

const router = express.Router();

// Member 3: F5 (book a vehicle) and F6 (cancel a booking).
router.get('/my', authenticate, getMyBookings);
router.post('/', authenticate, createBooking);
router.patch('/:id/cancel', authenticate, cancelBooking);

module.exports = router;
