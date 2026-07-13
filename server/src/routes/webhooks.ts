import { Router } from "express";
import express from "express";
import { inboundLead } from "../controllers/webhook.controller";
import {
  inboundWhatsApp,
  verifyWhatsAppWebhook,
} from "../controllers/whatsappWebhook.controller";
import { validateInboundLead } from "../validators/webhook.validator";

const router = Router();

// Public — called by n8n (or any integration) when a lead messages.
router.post("/lead", validateInboundLead, inboundLead);

// Public — WhatsApp itself posts here. Each business pastes its own URL
// (with its id) into its Twilio/Meta console.
// Meta sends JSON; Twilio sends form-encoded, so accept both bodies.
router.get("/whatsapp/:businessId", verifyWhatsAppWebhook); // Meta URL check
router.post(
  "/whatsapp/:businessId",
  express.urlencoded({ extended: false }),
  inboundWhatsApp
);

export default router;
