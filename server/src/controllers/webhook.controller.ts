import { Request, Response } from "express";
import { models } from "../dynamicModels";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { generateReply } from "../services/ai.service";
import { deliverReply } from "../services/delivery.service";
import { broadcastLeadChange } from "../services/lead.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Entry point for the automation loop (n8n posts here when a lead
 * messages the business on any channel):
 *   create lead → conversation → lead message → fetch knowledge →
 *   AI draft → auto-send or hold for approval → notify dashboards.
 */
export const inboundLead = asyncHandler(async (req: Request, res: Response) => {
  const { business_id, name, channel, source, message, contact } = req.body as {
    business_id: string;
    name: string;
    channel: string;
    source?: string;
    message: string;
    contact?: string;
  };

  const business: any = await models.businesses.findByPk(business_id, {
    include: [{ model: models.faqs }],
  });
  if (!business) throw ApiError.notFound("Business not found");

  // Uploaded PDFs are part of the business knowledge the AI reads.
  const documents: any[] = await models.documents.findAll({
    where: { business_id },
    attributes: ["filename", "content_text"],
  });

  const lead: any = await models.leads.create({
    business_id,
    name,
    channel,
    source: source ?? null,
    contact: contact ?? null, // phone/handle the reply goes back to
    status: "needs_approval",
    first_contact: new Date(),
  });

  const conversation: any = await models.conversations.create({
    lead_id: lead.id,
  });

  await models.messages.create({
    conversation_id: conversation.id,
    sender: "lead",
    body: message,
  });

  const reply = await generateReply(
    business,
    (business.faqs ?? []) as any[],
    message,
    documents
  );

  // A fallback draft (quota reached, AI outage) always waits for the
  // owner — only genuine AI replies are allowed to auto-send.
  const autoSent = Boolean(business.auto_send) && reply.aiUsed;
  const draft: any = await models.messages.create({
    conversation_id: conversation.id,
    sender: "business",
    body: reply.text,
    is_ai_draft: !autoSent,
  });

  await lead.update({ status: autoSent ? "replied" : "needs_approval" });
  // In auto-send mode the reply goes straight out; otherwise it waits
  // for the owner's approval before anything is delivered.
  if (autoSent) await deliverReply(lead, draft);
  await broadcastLeadChange(business_id, lead);

  res.status(201).json(
    new ApiResponse(
      201,
      {
        lead_id: lead.id,
        conversation_id: conversation.id,
        message: draft,
        auto_sent: autoSent,
        ai_used: reply.aiUsed,
        reason: reply.reason,
      },
      autoSent ? "Reply sent automatically" : "Draft awaiting approval"
    )
  );
});
