import mongoose from "mongoose";

// Keep these field names aligned with the shared Booking model used by Member 3.
const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: true },
  total_price: Number,
  status: { type: String, default: "confirmed" }
}, { timestamps: true });

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
