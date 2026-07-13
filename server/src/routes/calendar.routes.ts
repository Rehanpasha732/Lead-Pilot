import { Router } from "express";
import {
  getGoogleAuthUrl,
  googleCallback,
} from "../controllers/calendar.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.get("/google/url", authMiddleware, getGoogleAuthUrl);
// Public — Google's browser redirect lands here (identity is in `state`).
router.get("/google/callback", googleCallback);

export default router;
