import "dotenv/config";
import { models } from "../dynamicModels";
import { decrypt } from "../utils/crypto";

/**
 * Outbound WhatsApp delivery.
 *
 * Credentials belong to the business and live (encrypted) in the
 * channels table — each business sends from its own number. Only this
 * file talks to a provider, so adding one is a change in here alone.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export type WhatsAppProvider = "twilio" | "meta";

export interface TwilioCredentials {
  account_sid: string;
  auth_token: string;
}

export interface MetaCredentials {
  access_token: string;
  phone_number_id: string;
}

export interface WhatsAppConnection {
  provider: WhatsAppProvider;
  senderId: string; // the business's WhatsApp number (or Meta phone id)
  credentials: TwilioCredentials | MetaCredentials;
}

// Providers want a bare international number: digits only.
const normalize = (raw: string) => String(raw).replace(/[^\d]/g, "");

/** Loads a business's connected WhatsApp channel, or null if it has none. */
export async function getWhatsAppConnection(
  businessId: string
): Promise<WhatsAppConnection | null> {
  const channel: any = await models.channels.findOne({
    where: { business_id: businessId, type: "whatsapp", connected: true },
  });
  if (!channel?.credentials) return null;

  return {
    provider: channel.provider as WhatsAppProvider,
    senderId: channel.sender_id,
    credentials: JSON.parse(decrypt(channel.credentials)),
  };
}

export interface SendResult {
  sent: boolean;
  providerMessageId?: string;
  error?: string;
}

export async function sendWhatsApp(
  connection: WhatsAppConnection | null,
  to: string,
  body: string
): Promise<SendResult> {
  if (!connection) return { sent: false, error: "WhatsApp is not connected" };
  if (!to) return { sent: false, error: "This lead has no phone number" };

  try {
    return connection.provider === "twilio"
      ? await sendViaTwilio(connection, normalize(to), body)
      : await sendViaMeta(connection, normalize(to), body);
  } catch (err) {
    const message = (err as Error).message;
    console.error("[whatsapp] send failed:", message);
    return { sent: false, error: message };
  }
}

async function sendViaTwilio(
  connection: WhatsAppConnection,
  to: string,
  body: string
): Promise<SendResult> {
  const { account_sid: sid, auth_token: token } =
    connection.credentials as TwilioCredentials;

  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        From: `whatsapp:+${normalize(connection.senderId)}`,
        To: `whatsapp:+${to}`,
        Body: body,
      }).toString(),
    }
  );

  const data: any = await res.json();
  if (!res.ok) throw new Error(data?.message || `Twilio responded ${res.status}`);
  return { sent: true, providerMessageId: data.sid };
}

async function sendViaMeta(
  connection: WhatsAppConnection,
  to: string,
  body: string
): Promise<SendResult> {
  const { access_token: token, phone_number_id: phoneId } =
    connection.credentials as MetaCredentials;

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body },
      }),
    }
  );

  const data: any = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `Meta responded ${res.status}`);
  return { sent: true, providerMessageId: data.messages?.[0]?.id };
}

/**
 * Proves the credentials work before we store them as "connected" —
 * the owner finds out at connect time, not when a lead is waiting.
 */
export async function verifyCredentials(
  connection: WhatsAppConnection
): Promise<{ ok: boolean; error?: string }> {
  try {
    if (connection.provider === "twilio") {
      const { account_sid: sid, auth_token: token } =
        connection.credentials as TwilioCredentials;
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}.json`,
        {
          headers: {
            Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
          },
        }
      );
      if (!res.ok) {
        const data: any = await res.json().catch(() => ({}));
        return {
          ok: false,
          error:
            data?.message ||
            "Twilio rejected those details — check the Account SID and Auth Token.",
        };
      }
      return { ok: true };
    }

    const { access_token: token, phone_number_id: phoneId } =
      connection.credentials as MetaCredentials;
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneId}?fields=display_phone_number`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) {
      const data: any = await res.json().catch(() => ({}));
      return {
        ok: false,
        error:
          data?.error?.message ||
          "Meta rejected those details — check the token and phone number ID.",
      };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}
