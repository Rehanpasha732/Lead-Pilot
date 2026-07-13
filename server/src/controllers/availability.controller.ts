import { Response } from "express";
import { AuthRequest } from "../interfaces";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { getBusinessForUser } from "../services/lead.service";
import { getOrCreateAvailability } from "../services/availability.service";

export const getAvailability = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const availability = await getOrCreateAvailability(business.id);
    res.json(new ApiResponse(200, availability));
  }
);

export const updateAvailability = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const availability = await getOrCreateAvailability(business.id);

    const { calendar_connected, work_days, day_start, day_end, slot_minutes } =
      req.body;
    const fields: Record<string, unknown> = {};
    if (typeof calendar_connected === "boolean") {
      fields.calendar_connected = calendar_connected;
      if (calendar_connected) {
        // Keep 'google' once OAuth has been completed; otherwise mark
        // the built-in scheduler as the provider.
        fields.provider =
          availability.provider === "google" ? "google" : "leadpilot";
      } else {
        // Disconnect: drop provider and any stored Google tokens.
        fields.provider = null;
        fields.google_refresh_token = null;
        fields.google_access_token = null;
        fields.google_token_expiry = null;
      }
    }
    if (Array.isArray(work_days)) fields.work_days = work_days;
    if (day_start) fields.day_start = day_start;
    if (day_end) fields.day_end = day_end;
    if (slot_minutes) fields.slot_minutes = slot_minutes;

    await availability.update(fields);
    res.json(new ApiResponse(200, availability, "Availability updated"));
  }
);
