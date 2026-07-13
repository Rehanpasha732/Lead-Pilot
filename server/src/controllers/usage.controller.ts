import { Response } from "express";
import { AuthRequest } from "../interfaces";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { getBusinessForUser } from "../services/lead.service";
import { getUsage } from "../services/usage.service";

export const getAiUsage = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const usage = await getUsage(business.id, business.plan);
    res.json(new ApiResponse(200, { ...usage, plan: business.plan }));
  }
);
