import { Router } from "express";
import authRoutes from "./auth.routes";
import businessRoutes from "./businesses";
import leadRoutes from "./leads";
import messageRoutes from "./messages";
import meetingRoutes from "./meetings";
import availabilityRoutes from "./availability.routes";
import calendarRoutes from "./calendar.routes";
import channelRoutes from "./channels.routes";
import { getAiUsage } from "../controllers/usage.controller";
import webhookRoutes from "./webhooks";
import { authMiddleware } from "../middlewares/auth.middleware";
import { rateLimit } from "../middlewares/rateLimit.middleware";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok" });
});

router.use("/auth", rateLimit(20), authRoutes);
router.use("/webhooks", rateLimit(120), webhookRoutes);

router.use("/businesses", authMiddleware, businessRoutes);
router.use("/leads", authMiddleware, leadRoutes);
router.use("/messages", authMiddleware, messageRoutes);
router.use("/meetings", authMiddleware, meetingRoutes);
router.use("/availability", authMiddleware, availabilityRoutes);
router.use("/channels", authMiddleware, channelRoutes);
router.get("/usage", authMiddleware, getAiUsage);
// Auth is applied per-route inside (the OAuth callback must be public).
router.use("/calendar", calendarRoutes);

export default router;
