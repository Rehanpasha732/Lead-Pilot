import { Router } from "express";
import {
  listLeads,
  leadStats,
  getLead,
  updateLeadStatus,
} from "../controllers/lead.controller";
import { regenerateDraft } from "../controllers/message.controller";
import { validateStatus } from "../validators/lead.validator";

const router = Router();

router.get("/", listLeads);
router.get("/stats", leadStats);
router.get("/:id", getLead);
router.patch("/:id/status", validateStatus, updateLeadStatus);
router.post("/:id/regenerate", regenerateDraft);

export default router;
