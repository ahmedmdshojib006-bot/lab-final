const express = require('express');
const Booking = require('../models/Booking');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Member 3 implements F5 (book a vehicle) and F6 (cancel a booking).
router.get('/my', authenticate, async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id }).populate('vehicle');
  res.json({ bookings });
});

module.exports = router;
