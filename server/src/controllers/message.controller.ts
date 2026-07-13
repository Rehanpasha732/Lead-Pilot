import { Response } from "express";
import { models } from "../dynamicModels";
import { AuthRequest } from "../interfaces";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { generateReply } from "../services/ai.service";
import { deliverReply } from "../services/delivery.service";
import {
  getBusinessForUser,
  getOwnedLead,
  broadcastLeadChange,
} from "../services/lead.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Loads a draft message and verifies (via conversation → lead) that it
// belongs to the requesting user's business.
async function getOwnedDraft(userId: string, messageId: string) {
  const business = await getBusinessForUser(userId);

  const message: any = await models.messages.findByPk(messageId, {
    include: [
      {
        model: models.conversations,
        include: [{ model: models.leads }],
      },
    ],
  });

  const lead = message?.conversation?.lead;
  if (!message || !lead || lead.business_id !== business.id) {
    throw ApiError.notFound("Message not found");
  }
  if (!message.is_ai_draft) {
    throw ApiError.badRequest("This message is not a pending AI draft");
  }
  return { business, message, lead };
}

// "Approve & send" — the one-click trust action.
export const approveDraft = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { business, message, lead } = await getOwnedDraft(
      req.user!.id,
      req.params.id
    );

    await message.update({ is_ai_draft: false });
    await lead.update({ status: "replied" });
    await deliverReply(lead, message); // actually send it to the lead
    await broadcastLeadChange(business.id, lead);

    res.json(
      new ApiResponse(
        200,
        message,
        message.delivery_status === "sent"
          ? "Reply approved and sent"
          : "Reply approved — but it could not be delivered"
      )
    );
  }
);

// Edit the draft body, then send it.
export const editAndSendDraft = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { business, message, lead } = await getOwnedDraft(
      req.user!.id,
      req.params.id
    );

    await message.update({ body: req.body.body, is_ai_draft: false });
    await lead.update({ status: "replied" });
    await deliverReply(lead, message);
    await broadcastLeadChange(business.id, lead);

    res.json(
      new ApiResponse(
        200,
        message,
        message.delivery_status === "sent"
          ? "Reply edited and sent"
          : "Reply saved — but it could not be delivered"
      )
    );
  }
);

// Re-run the AI on the lead's last message and refresh the draft.
export const regenerateDraft = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { business, lead } = await getOwnedLead(req.user!.id, req.params.id);

    const conversation: any = await models.conversations.findOne({
      where: { lead_id: lead.id },
      include: [{ model: models.messages }],
      order: [[models.messages, "created_at", "ASC"]],
    });
    if (!conversation) throw ApiError.notFound("Conversation not found");

    const messages: any[] = conversation.messages ?? [];
    const lastLeadMessage = [...messages]
      .reverse()
      .find((m) => m.sender === "lead");
    if (!lastLeadMessage) {
      throw ApiError.badRequest("No lead message to reply to");
    }

    const faqs = await models.faqs.findAll({
      where: { business_id: business.id },
    });
    const documents = await models.documents.findAll({
      where: { business_id: business.id },
      attributes: ["filename", "content_text"],
    });
    const reply = await generateReply(
      business,
      faqs as any[],
      lastLeadMessage.body,
      documents as any[],
      "regenerate"
    );

    // Regenerate is an explicit request for the AI — if the AI couldn't
    // run, say so plainly instead of silently returning a canned draft.
    if (!reply.aiUsed) {
      throw ApiError.badRequest(
        reply.reason || "The AI couldn't write a reply right now."
      );
    }

    // Update the pending draft in place, or create a fresh one.
    const existingDraft = [...messages]
      .reverse()
      .find((m) => m.is_ai_draft && m.sender === "business");

    let draft: any;
    if (existingDraft) {
      await existingDraft.update({ body: reply.text });
      draft = existingDraft;
    } else {
      draft = await models.messages.create({
        conversation_id: conversation.id,
        sender: "business",
        body: reply.text,
        is_ai_draft: true,
      });
    }

    await lead.update({ status: "needs_approval" });
    await broadcastLeadChange(business.id, lead);

    res.json(new ApiResponse(200, draft, "Draft regenerated"));
  }
);
