import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AuthRequest } from "../interfaces";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { getBusinessForUser } from "../services/lead.service";
import { getOrCreateAvailability } from "../services/availability.service";
import {
  isGoogleConfigured,
  buildAuthUrl,
  exchangeCode,
} from "../services/googleCalendar.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

const JWT_SECRET = () => process.env.JWT_SECRET as string;
const frontendUrl = () => process.env.FRONTEND_URL || "http://localhost:5173";

// Step 1: the app asks for a consent URL. The state is a short-lived
// signed token carrying the user — the OAuth callback arrives as a bare
// browser redirect with no Authorization header, so identity rides in
// the state parameter.
export const getGoogleAuthUrl = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!isGoogleConfigured()) {
      throw new ApiError(
        503,
        "Google Calendar is not configured on this server"
      );
    }
    await getBusinessForUser(req.user!.id); // must finish signup first

    const returnTo = String(req.query.returnTo || "/onboarding");
    const state = jwt.sign(
      { id: req.user!.id, returnTo, purpose: "gcal" },
      JWT_SECRET(),
      { expiresIn: "15m" }
    );

    res.json(new ApiResponse(200, { url: buildAuthUrl(state) }));
  }
);

// Step 2: Google redirects here after consent. Exchange the code,
// store the tokens on the business's availability, bounce back to the app.
export const googleCallback = asyncHandler(
  async (req: Request, res: Response) => {
    let returnTo = "/onboarding";
    try {
      const { code, state, error } = req.query as Record<string, string>;
      const payload = jwt.verify(state, JWT_SECRET()) as {
        id: string;
        returnTo?: string;
        purpose?: string;
      };
      if (payload.purpose !== "gcal") throw new Error("wrong state purpose");
      returnTo = payload.returnTo || returnTo;

      if (error || !code) throw new Error(error || "consent denied");

      const tokens = await exchangeCode(code);
      const business = await getBusinessForUser(payload.id);
      const availability = await getOrCreateAvailability(business.id);

      await availability.update({
        calendar_connected: true,
        provider: "google",
        // Google only returns a refresh_token on (re)consent — keep the
        // old one if this grant didn't include a fresh one.
        google_refresh_token:
          tokens.refresh_token ?? availability.google_refresh_token,
        google_access_token: tokens.access_token,
        google_token_expiry: new Date(Date.now() + tokens.expires_in * 1000),
      });

      res.redirect(`${frontendUrl()}${returnTo}?calendar=connected`);
    } catch (err) {
      console.error("[gcal] callback failed:", (err as Error).message);
      res.redirect(`${frontendUrl()}${returnTo}?calendar=error`);
    }
  }
);
