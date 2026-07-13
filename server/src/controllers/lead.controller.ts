import { Response } from "express";
import { models } from "../dynamicModels";
import { AuthRequest } from "../interfaces";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import {
  getBusinessForUser,
  getOwnedLead,
  getStats,
  broadcastLeadChange,
} from "../services/lead.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

export const listLeads = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);

    const where: Record<string, unknown> = { business_id: business.id };
    if (req.query.status) where.status = String(req.query.status);

    const leads = await models.leads.findAll({
      where,
      order: [["first_contact", "DESC"]],
      include: [
        {
          model: models.conversations,
          include: [{ model: models.messages }],
        },
      ],
    });

    // Flatten a one-line preview (the lead's first message) per row.
    const rows = (leads as any[]).map((lead) => {
      const plain = lead.get({ plain: true });
      const msgs = plain.conversations?.[0]?.messages ?? [];
      msgs.sort(
        (a: any, b: any) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      const firstLeadMsg = msgs.find((m: any) => m.sender === "lead");
      const { conversations, ...rest } = plain;
      return { ...rest, preview: firstLeadMsg?.body ?? null };
    });

    res.json(new ApiResponse(200, rows));
  }
);

export const leadStats = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    res.json(new ApiResponse(200, await getStats(business.id)));
  }
);

export const getLead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const business = await getBusinessForUser(req.user!.id);

  const lead = await models.leads.findOne({
    where: { id: req.params.id, business_id: business.id },
    include: [
      {
        model: models.conversations,
        include: [{ model: models.messages }],
      },
      { model: models.meetings },
    ],
    order: [
      [models.conversations, models.messages, "created_at", "ASC"],
      [models.meetings, "slot_time", "ASC"],
    ],
  });

  if (!lead) {
    res.status(404).json(new ApiResponse(404, null, "Lead not found"));
    return;
  }
  res.json(new ApiResponse(200, lead));
});

export const updateLeadStatus = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { business, lead } = await getOwnedLead(req.user!.id, req.params.id);

    await lead.update({ status: req.body.status });
    await broadcastLeadChange(business.id, lead);

    res.json(new ApiResponse(200, lead, "Lead status updated"));
  }
);
