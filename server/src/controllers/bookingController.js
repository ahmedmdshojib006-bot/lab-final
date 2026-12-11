const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_BOOKING_DAYS = 7;

/**
 * Parse a date string or Date into a UTC midnight Date for calendar-day comparison.
 * Returns null if the input is missing or invalid.
 */
function parseUtcDateOnly(value) {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (dateOnlyMatch) {
      const year = Number(dateOnlyMatch[1]);
      const month = Number(dateOnlyMatch[2]);
      const day = Number(dateOnlyMatch[3]);
      const candidate = new Date(Date.UTC(year, month - 1, day));
      if (
        candidate.getUTCFullYear() !== year ||
        candidate.getUTCMonth() !== month - 1 ||
        candidate.getUTCDate() !== day
      ) {
        return null;
      }
      return candidate;
    }
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
}

function getTodayUtcMidnight() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/**
 * F5: Book a vehicle for an inclusive date range (1 to 7 days).
 */
async function createBooking(req, res, next) {
  try {
    const vehicleId = req.body.vehicleId || req.body.vehicle;
    const rawStartDate = req.body.start_date || req.body.startDate;
    const rawEndDate = req.body.end_date || req.body.endDate;

    if (!vehicleId || !mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ message: 'Valid vehicle ID is required' });
    }

    const startDate = parseUtcDateOnly(rawStartDate);
    const endDate = parseUtcDateOnly(rawEndDate);

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Valid start_date and end_date are required' });
    }

    const today = getTodayUtcMidnight();
    if (startDate < today) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    if (endDate < startDate) {
      return res.status(400).json({ message: 'End date cannot be before start date' });
    }

    const days = Math.round((endDate - startDate) / MS_PER_DAY) + 1;
    if (days > MAX_BOOKING_DAYS) {
      return res.status(400).json({ message: `Booking duration cannot exceed ${MAX_BOOKING_DAYS} days` });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (!vehicle.available) {
      return res.status(400).json({ message: 'Vehicle is currently unavailable for booking' });
    }

    const overlapping = await Booking.findOne({
      vehicle: vehicle._id,
      status: { $in: ['booked', 'active'] },
      start_date: { $lte: endDate },
      end_date: { $gte: startDate }
    });

    if (overlapping) {
      return res.status(409).json({ message: 'Vehicle is already booked for the selected dates' });
    }

    const totalPrice = days * vehicle.daily_rate;

    const booking = await Booking.create({
      user: req.user._id,
      vehicle: vehicle._id,
      start_date: startDate,
      end_date: endDate,
      total_price: totalPrice,
      status: 'booked'
    });

    await booking.populate('vehicle');

    return res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * List bookings belonging to the authenticated user.
 */
async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('vehicle')
      .sort({ start_date: -1, createdAt: -1 });
    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
}

/**
 * F6: Cancel a booking owned by the authenticated user before its start date.
 */
async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Valid booking ID is required' });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: You can only cancel your own bookings' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    if (booking.status === 'active' || booking.status === 'returned') {
      return res.status(400).json({ message: 'Cannot cancel an active or returned booking' });
    }

    const today = getTodayUtcMidnight();
    const bookingStart = parseUtcDateOnly(booking.start_date);
    if (!bookingStart || today >= bookingStart) {
      return res.status(400).json({ message: 'Cannot cancel a booking that has already started' });
    }

    booking.status = 'cancelled';
    await booking.save();
    await booking.populate('vehicle');

    return res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking
};
