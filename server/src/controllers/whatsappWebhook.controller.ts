import { Request, Response } from "express";
import { models } from "../dynamicModels";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { generateReply } from "../services/ai.service";
import { deliverReply } from "../services/delivery.service";
import { broadcastLeadChange } from "../services/lead.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

interface InboundMessage {
  from: string; // the lead's WhatsApp number
  name: string;
  text: string;
}

// Twilio posts form fields; Meta posts a nested JSON envelope. Accept
// either shape without caring which provider this business uses.
function parseInbound(req: Request): InboundMessage | null {
  const body: any = req.body ?? {};

  if (body.From && body.Body) {
    return {
      from: String(body.From).replace("whatsapp:", "").replace(/[^\d]/g, ""),
      name: body.ProfileName || "WhatsApp lead",
      text: String(body.Body),
    };
  }

  const value = body?.entry?.[0]?.changes?.[0]?.value;
  const message = value?.messages?.[0];
  if (!message?.text?.body) return null; // delivery receipts, status callbacks…
  return {
    from: String(message.from).replace(/[^\d]/g, ""),
    name: value?.contacts?.[0]?.profile?.name || "WhatsApp lead",
    text: message.text.body,
  };
}

/**
 * Meta verifies the webhook URL with a GET challenge before it will
 * deliver messages. Twilio doesn't need this.
 */
export const verifyWhatsAppWebhook = (req: Request, res: Response): void => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN) {
    res.status(200).send(challenge);
    return;
  }
  res.sendStatus(403);
};

/**
 * A real WhatsApp message arrives here. The business is identified by
 * the id in the URL — that's the webhook each owner pastes into their
 * own Twilio/Meta console, so one server serves every business.
 *
 * Providers retry on non-2xx, so this always answers 200: a failure
 * would otherwise loop the same message forever.
 */
export const inboundWhatsApp = asyncHandler(
  async (req: Request, res: Response) => {
    const ok = (message: string, data: unknown = null) =>
      res.status(200).json(new ApiResponse(200, data, message));

    const inbound = parseInbound(req);
    if (!inbound) return ok("Ignored");

    const business: any = await models.businesses.findByPk(
      req.params.businessId,
      { include: [{ model: models.faqs }] }
    );
    if (!business) {
      console.error(
        `[whatsapp] inbound for unknown business ${req.params.businessId}`
      );
      return ok("Unknown business");
    }

    // Same sender + same business = same lead, so the thread stays whole.
    let lead: any = await models.leads.findOne({
      where: { business_id: business.id, contact: inbound.from },
      order: [["created_at", "DESC"]],
    });

    let conversation: any = null;
    if (lead) {
      conversation = await models.conversations.findOne({
        where: { lead_id: lead.id },
        order: [["created_at", "DESC"]],
      });
    } else {
      lead = await models.leads.create({
        business_id: business.id,
        name: inbound.name,
        channel: "whatsapp",
        source: "WhatsApp",
        contact: inbound.from,
        status: "needs_approval",
        first_contact: new Date(),
      });
    }
    if (!conversation) {
      conversation = await models.conversations.create({ lead_id: lead.id });
    }

    await models.messages.create({
      conversation_id: conversation.id,
      sender: "lead",
      body: inbound.text,
    });

    const documents: any[] = await models.documents.findAll({
      where: { business_id: business.id },
      attributes: ["filename", "content_text"],
    });

    const reply = await generateReply(
      business,
      (business.faqs ?? []) as any[],
      inbound.text,
      documents
    );

    // If the AI didn't actually write this (quota reached, outage), never
    // auto-send it — the owner should see the generic draft first.
    const autoSend = Boolean(business.auto_send) && reply.aiUsed;
    const draft: any = await models.messages.create({
      conversation_id: conversation.id,
      sender: "business",
      body: reply.text,
      is_ai_draft: !autoSend,
    });

    await lead.update({ status: autoSend ? "replied" : "needs_approval" });
    if (autoSend) await deliverReply(lead, draft);
    await broadcastLeadChange(business.id, lead);

    return ok(
      autoSend ? "Replied automatically" : "Draft awaiting approval",
      { lead_id: lead.id, auto_sent: autoSend, ai_used: reply.aiUsed, reason: reply.reason }
    );
  }
);
