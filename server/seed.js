import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

const ADMIN = {
  name: "System Admin",
  email: "admin@gmail.com",
  phone: "01700000000",
  password: "Admin@12345",
  role: "admin"
};

try {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in .env");
  await mongoose.connect(process.env.MONGO_URI);

  const hashedPassword = await bcrypt.hash(ADMIN.password, 10);
  const admin = await User.findOneAndUpdate(
    { email: ADMIN.email },
    {
      $set: {
        name: ADMIN.name,
        phone: ADMIN.phone,
        password: hashedPassword,
        role: "admin"
      }
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  console.log("Admin account is ready:");
  console.log("Email:", ADMIN.email);
  console.log("Password:", ADMIN.password);
  console.log("Role:", admin.role);
} catch (err) {
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
