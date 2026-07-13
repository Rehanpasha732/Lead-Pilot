import { Router } from "express";
import {
  getAvailability,
  updateAvailability,
} from "../controllers/availability.controller";
import { validateAvailability } from "../validators/availability.validator";

const router = Router();

router.get("/", getAvailability);
router.put("/", validateAvailability, updateAvailability);

export default router;
