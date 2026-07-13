import { Router } from "express";
import {
  approveDraft,
  editAndSendDraft,
} from "../controllers/message.controller";
import { validateEdit } from "../validators/message.validator";

const router = Router();

router.post("/:id/approve", approveDraft);
router.post("/:id/edit", validateEdit, editAndSendDraft);

export default router;
