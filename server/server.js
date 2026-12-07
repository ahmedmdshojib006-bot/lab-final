import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (_req, res) => res.json({ message: "Vehicle Rental API is running" }));
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on ${PORT}`)))
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
