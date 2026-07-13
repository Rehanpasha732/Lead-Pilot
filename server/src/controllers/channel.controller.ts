import { Response } from "express";
import { models } from "../dynamicModels";
import { AuthRequest } from "../interfaces";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHandler";
import { encrypt, decrypt, maskSecret } from "../utils/crypto";
import { getBusinessForUser } from "../services/lead.service";
import {
  verifyCredentials,
  WhatsAppConnection,
  TwilioCredentials,
  MetaCredentials,
} from "../services/whatsapp.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

const baseUrl = () => process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 4000}`;

// The URL the owner pastes into Twilio/Meta so inbound messages reach
// this business (the id in the path is how we know whose they are).
const webhookUrl = (businessId: string) =>
  `${baseUrl()}/api/webhooks/whatsapp/${businessId}`;

// Never return raw secrets — the owner sees enough to recognise them.
function present(channel: any, businessId: string) {
  const creds = channel?.credentials
    ? JSON.parse(decrypt(channel.credentials))
    : null;

  return {
    type: "whatsapp",
    connected: Boolean(channel?.connected),
    provider: channel?.provider ?? null,
    sender_id: channel?.sender_id ?? null,
    verified_at: channel?.verified_at ?? null,
    webhook_url: webhookUrl(businessId),
    account_sid: creds?.account_sid ?? null,
    auth_token_masked: creds?.auth_token ? maskSecret(creds.auth_token) : null,
    phone_number_id: creds?.phone_number_id ?? null,
  };
}

export const listChannels = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const whatsapp: any = await models.channels.findOne({
      where: { business_id: business.id, type: "whatsapp" },
    });
    res.json(new ApiResponse(200, { whatsapp: present(whatsapp, business.id) }));
  }
);

/**
 * Connect (or re-connect) WhatsApp for this business. The credentials
 * are verified against the provider before anything is stored as
 * connected — a bad token is caught here, not when a lead is waiting.
 */
export const connectWhatsApp = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const { provider, sender_id, account_sid, auth_token, access_token, phone_number_id } =
      req.body;

    let credentials: TwilioCredentials | MetaCredentials;
    if (provider === "twilio") {
      if (!account_sid || !auth_token || !sender_id) {
        throw ApiError.badRequest(
          "Account SID, Auth Token and WhatsApp number are all required"
        );
      }
      credentials = { account_sid, auth_token };
    } else if (provider === "meta") {
      if (!access_token || !phone_number_id) {
        throw ApiError.badRequest(
          "Access token and phone number ID are both required"
        );
      }
      credentials = { access_token, phone_number_id };
    } else {
      throw ApiError.badRequest('Provider must be "twilio" or "meta"');
    }

    const connection: WhatsAppConnection = {
      provider,
      senderId: sender_id || phone_number_id,
      credentials,
    };

    const check = await verifyCredentials(connection);
    if (!check.ok) throw ApiError.badRequest(check.error as string);

    const fields = {
      business_id: business.id,
      type: "whatsapp",
      provider,
      sender_id: connection.senderId,
      credentials: encrypt(JSON.stringify(credentials)),
      connected: true,
      verified_at: new Date(),
    };

    const existing: any = await models.channels.findOne({
      where: { business_id: business.id, type: "whatsapp" },
    });
    const channel: any = existing
      ? await existing.update(fields)
      : await models.channels.create(fields);

    res.json(
      new ApiResponse(200, present(channel, business.id), "WhatsApp connected")
    );
  }
);

// Re-checks the stored credentials against the provider, on demand.
export const testWhatsApp = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const channel: any = await models.channels.findOne({
      where: { business_id: business.id, type: "whatsapp" },
    });
    if (!channel?.credentials) {
      throw ApiError.badRequest("WhatsApp isn't connected yet");
    }

    const check = await verifyCredentials({
      provider: channel.provider,
      senderId: channel.sender_id,
      credentials: JSON.parse(decrypt(channel.credentials)),
    });

    if (!check.ok) {
      await channel.update({ connected: false });
      throw ApiError.badRequest(check.error as string);
    }

    await channel.update({ connected: true, verified_at: new Date() });
    res.json(
      new ApiResponse(200, present(channel, business.id), "WhatsApp is working")
    );
  }
);

export const disconnectWhatsApp = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const business = await getBusinessForUser(req.user!.id);
    const channel: any = await models.channels.findOne({
      where: { business_id: business.id, type: "whatsapp" },
    });
    if (channel) {
      // Drop the credentials outright — disconnected means we no longer
      // hold the keys to someone's WhatsApp number.
      await channel.update({
        connected: false,
        credentials: null,
        sender_id: null,
        provider: null,
        verified_at: null,
      });
    }
    res.json(
      new ApiResponse(200, present(null, business.id), "WhatsApp disconnected")
    );
  }
);
