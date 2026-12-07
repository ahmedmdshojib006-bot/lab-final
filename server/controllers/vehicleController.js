import mongoose from "mongoose";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";

const validTypes = ["Bike", "Car"];
const nonCancelled = { status: { $ne: "cancelled" } };

// F4 — public vehicle browse/filter.
export async function browseVehicles(req, res) {
  try {
    const { type, maxRate, startDate, endDate } = req.query;
    const filter = { available: true };
    if (type) {
      if (!validTypes.includes(type)) return res.status(400).json({ message: "Type must be Bike or Car" });
      filter.type = type;
    }
    if (maxRate !== undefined && maxRate !== "") {
      const rate = Number(maxRate);
      if (!Number.isFinite(rate) || rate <= 0) return res.status(400).json({ message: "Maximum daily rate must be greater than 0" });
      filter.daily_rate = { $lte: rate };
    }

    const hasStart = Boolean(startDate), hasEnd = Boolean(endDate);
    if (hasStart !== hasEnd) return res.status(400).json({ message: "Provide both startDate and endDate" });

    if (hasStart) {
      const start = new Date(`${startDate}T00:00:00.000Z`);
      const end = new Date(`${endDate}T00:00:00.000Z`);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
        return res.status(400).json({ message: "Invalid date range" });
      }
      // Inclusive overlap: existing.start <= requested.end AND existing.end >= requested.start.
      const overlaps = await Booking.find({
        ...nonCancelled,
        start_date: { $lte: end },
        end_date: { $gte: start }
      }).distinct("vehicle");
      filter._id = { $nin: overlaps };
    }

    const vehicles = await Vehicle.find(filter).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: "Could not browse vehicles", error: err.message });
  }
}

// F3 — admin list.
export async function listAdminVehicles(_req, res) {
  try {
    res.json(await Vehicle.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: "Could not load vehicles", error: err.message });
  }
}

export async function createVehicle(req, res) {
  try {
    const { name, type, daily_rate, available = true } = req.body;
    if (!name?.trim() || !validTypes.includes(type) || !Number.isFinite(Number(daily_rate)) || Number(daily_rate) <= 0) {
      return res.status(400).json({ message: "Name, valid type (Bike/Car), and daily rate greater than 0 are required" });
    }
    const vehicle = await Vehicle.create({ name: name.trim(), type, daily_rate: Number(daily_rate), available: Boolean(available) });
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ message: "Could not create vehicle", error: err.message });
  }
}

export async function updateVehicle(req, res) {
  try {
    const { name, type, daily_rate, available } = req.body;
    const update = {};
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ message: "Name cannot be empty" });
      update.name = String(name).trim();
    }
    if (type !== undefined) {
      if (!validTypes.includes(type)) return res.status(400).json({ message: "Type must be Bike or Car" });
      update.type = type;
    }
    if (daily_rate !== undefined) {
      if (!Number.isFinite(Number(daily_rate)) || Number(daily_rate) <= 0) return res.status(400).json({ message: "Daily rate must be greater than 0" });
      update.daily_rate = Number(daily_rate);
    }
    if (available !== undefined) update.available = Boolean(available);

    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    res.json(vehicle);
  } catch (err) {
    res.status(400).json({ message: "Could not update vehicle", error: err.message });
  }
}

export async function toggleAvailability(req, res) {
  try {
    const { available } = req.body;
    if (typeof available !== "boolean") return res.status(400).json({ message: "available must be true or false" });
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, { available }, { new: true });
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ message: "Could not change availability", error: err.message });
  }
}

export async function deleteVehicle(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid vehicle id" });
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    // Upcoming or currently active booking: booking has not ended yet and is not cancelled.
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const hasUpcomingOrActiveBooking = await Booking.exists({
      vehicle: vehicle._id,
      ...nonCancelled,
      end_date: { $gte: today }
    });
    if (hasUpcomingOrActiveBooking) {
      return res.status(409).json({ message: "Cannot delete: this vehicle has an upcoming or active booking" });
    }

    await Vehicle.findByIdAndDelete(vehicle._id);
    res.json({ message: "Vehicle deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Could not delete vehicle", error: err.message });
  }
}
