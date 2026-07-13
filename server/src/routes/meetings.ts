import { Router } from "express";
import { getSlots, bookMeeting } from "../controllers/meeting.controller";
import { validateBooking } from "../validators/meeting.validator";

const router = Router();

router.get("/slots", getSlots);
router.post("/", validateBooking, bookMeeting);

export default router;
