import { Response } from "express";
import { models } from "../dynamicModels";
import { AuthRequest } from "../interfaces";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { getBusinessForUser } from "../services/lead.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Create the business on first call, update the knowledge afterwards —
// this is the "fuel" the AI reads before every reply.
export const upsertBusiness = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { name, type, services, reply_tone, reply_rules } = req.body;
    const fields = { name, type, services, reply_tone, reply_rules };

    let business: any = await models.businesses.findOne({
      where: { user_id: req.user!.id },
    });

    if (business) {
      await business.update(fields);
      res.json(new ApiResponse(200, business, "Business updated"));
    } else {
      business = await models.businesses.create({
        ...fields,
        user_id: req.user!.id,
      });
      res.status(201).json(new ApiResponse(201, business, "Business created"));
    }
  }
);

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const business = await getBusinessForUser(req.user!.id, true);
  res.json(new ApiResponse(200, business));
});

export const addFaq = asyncHandler(async (req: AuthRequest, res: Response) => {
  const business = await getBusinessForUser(req.user!.id);
  const { question, answer } = req.body;

  const faq = await models.faqs.create({
    business_id: business.id,
    question,
    answer,
  });
  res.status(201).json(new ApiResponse(201, faq, "FAQ added"));
});

export const deleteFaq = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);

    const deleted = await models.faqs.destroy({
      where: { id: req.params.id, business_id: business.id },
    });
    if (!deleted) throw ApiError.notFound("FAQ not found");

    res.json(new ApiResponse(200, { id: req.params.id }, "FAQ removed"));
  }
);

// The core trust toggle: approve-before-send (false) vs auto-send (true).
export const toggleAutoSend = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);

    const next =
      typeof req.body.auto_send === "boolean"
        ? req.body.auto_send
        : !business.auto_send;

    await business.update({ auto_send: next });
    res.json(
      new ApiResponse(
        200,
        business,
        next ? "Auto-send enabled" : "Approve-before-send enabled"
      )
    );
  }
);
