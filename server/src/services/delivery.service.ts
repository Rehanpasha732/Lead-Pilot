import { sendWhatsApp, getWhatsAppConnection } from "./whatsapp.service";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Delivers an approved reply to the lead on the channel they came in on,
 * using that business's own connected credentials, and records the
 * outcome on the message.
 *
 * A delivery failure never throws: the reply is already saved and the
 * owner can see it failed. Losing the record would be worse than a
 * message that needs re-sending.
 */
export async function deliverReply(lead: any, message: any): Promise<void> {
  if (lead.channel !== "whatsapp") {
    // Instagram / website replies aren't wired to a provider yet.
    await message.update({
      delivery_status: "pending",
      delivery_error: `Sending on "${lead.channel}" isn't connected yet`,
    });
    return;
  }

  const connection = await getWhatsAppConnection(lead.business_id);
  const result = await sendWhatsApp(connection, lead.contact, message.body);

  await message.update(
    result.sent
      ? {
          delivery_status: "sent",
          delivery_error: null,
          provider_message_id: result.providerMessageId ?? null,
        }
      : {
          delivery_status: "failed",
          delivery_error: result.error ?? "Unknown error",
        }
  );
}
