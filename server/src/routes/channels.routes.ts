import { Router } from "express";
import {
  listChannels,
  connectWhatsApp,
  testWhatsApp,
  disconnectWhatsApp,
} from "../controllers/channel.controller";

const router = Router();

router.get("/", listChannels);
router.post("/whatsapp", connectWhatsApp);
router.post("/whatsapp/test", testWhatsApp);
router.delete("/whatsapp", disconnectWhatsApp);

export default router;
