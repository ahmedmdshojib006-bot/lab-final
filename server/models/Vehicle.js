import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ["Bike", "Car"], required: true },
  daily_rate: { type: Number, required: true, min: [0.01, "Daily rate must be greater than 0"] },
  available: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Vehicle", vehicleSchema);
