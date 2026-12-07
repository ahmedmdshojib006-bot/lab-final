import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import {
  browseVehicles, listAdminVehicles, createVehicle, updateVehicle,
  toggleAvailability, deleteVehicle
} from "../controllers/vehicleController.js";

const router = Router();
router.get("/", browseVehicles); // F4: customers browse without login
router.get("/admin", authenticate, requireAdmin, listAdminVehicles);
router.post("/", authenticate, requireAdmin, createVehicle);
router.patch("/:id", authenticate, requireAdmin, updateVehicle);
router.patch("/:id/availability", authenticate, requireAdmin, toggleAvailability);
router.delete("/:id", authenticate, requireAdmin, deleteVehicle);
export default router;
