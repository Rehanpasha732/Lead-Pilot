import { generateChat, hasAiKey, provider } from "../config/ai";
import { getUsage, recordAiCall } from "./usage.service";

interface BusinessLike {
  id?: string;
  plan?: string | null;
  name: string;
  type?: string | null;
  services?: string | null;
  reply_tone?: string | null;
  reply_rules?: string | null;
}

export interface ReplyResult {
  text: string;
  aiUsed: boolean;
  // Set when the AI was skipped: quota reached, no key, or an outage.
  reason?: string;
}

interface FaqLike {
  question: string;
  answer: string;
}

interface DocumentLike {
  filename: string;
  content_text: string;
}

// Keep the uploaded-document section bounded so one long brochure can't
// crowd out the services/FAQ knowledge in the prompt.
const MAX_DOC_CHARS = 6_000;

function buildDocumentBlock(documents: DocumentLike[]): string {
  if (documents.length === 0) return "";

  const perDoc = Math.floor(MAX_DOC_CHARS / documents.length);
  const blocks = documents.map(
    (d) => `[${d.filename}]\n${(d.content_text || "").slice(0, perDoc)}`
  );
  return [
    `--- Uploaded documents (brochures, price lists, policies) ---`,
    blocks.join("\n\n"),
  ].join("\n");
}

const toneInstructions: Record<string, string> = {
  friendly: "Warm, upbeat and personal. Use the lead's first name when known.",
  formal: "Professional and courteous. No slang or emoji.",
  short_direct: "Brief and to the point — two or three sentences maximum.",
};

/**
 * The ONLY place the AI is called. Improve the prompt here and every
 * reply (webhook drafts, regenerations) improves with it.
 */
export async function generateReply(
  business: BusinessLike,
  faqs: FaqLike[],
  leadMessage: string,
  documents: DocumentLike[] = [],
  kind: "reply" | "regenerate" = "reply"
): Promise<ReplyResult> {
  const faqBlock =
    faqs.length > 0
      ? faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n")
      : "(none provided)";

  const systemPrompt = [
    `You are the assistant replying to a potential customer (a lead) on behalf of "${business.name}", a ${(business.type || "small").replace("_", " ")} business.`,
    ``,
    `Business knowledge — this is ALL you know; never invent services, prices or facts beyond it:`,
    `--- Services & prices ---`,
    business.services || "(none provided)",
    `--- Frequently asked questions ---`,
    faqBlock,
    buildDocumentBlock(documents),
    ``,
    `Tone: ${toneInstructions[business.reply_tone || "friendly"] || toneInstructions.friendly}`,
    business.reply_rules
      ? `Rules you MUST follow: ${business.reply_rules}`
      : "",
    ``,
    `Write the reply as the business (first person "we"). Answer the lead's question using only the knowledge above. If the knowledge doesn't cover it, say you'll check and get back to them. When it makes sense, offer to book a meeting or viewing. Reply with the message text only — no quotes, no signature.`,
  ]
    .filter(Boolean)
    .join("\n");

  const fallback = `Thanks for reaching out to ${business.name}! We'd be happy to help with that — one of our team will get you the details right away. Would you like to book a quick meeting so we can walk you through everything?`;

  // No key configured → canned reply so the full flow works locally.
  if (!hasAiKey()) {
    console.warn(`[ai] no API key for provider "${provider}" — using fallback`);
    return { text: fallback, aiUsed: false, reason: "AI is not configured" };
  }

  // Usage caps: stop calling the AI, but still capture the lead with a
  // safe draft the owner can edit and send themselves.
  if (business.id) {
    const usage = await getUsage(business.id, business.plan ?? undefined);
    if (!usage.allowed) {
      console.warn(`[ai] quota reached for business ${business.id}: ${usage.reason}`);
      return { text: fallback, aiUsed: false, reason: usage.reason };
    }
  }

  // An AI outage (quota, rate limit, network) must never lose a lead —
  // fall back to a safe generic draft instead of failing the request.
  try {
    const text = await generateChat(systemPrompt, leadMessage);
    if (!text) {
      return { text: fallback, aiUsed: false, reason: "The AI returned nothing" };
    }
    if (business.id) await recordAiCall(business.id, kind);
    return { text, aiUsed: true };
  } catch (err) {
    const message = (err as Error).message;
    console.error("[ai] reply generation failed, using fallback:", message);
    return { text: fallback, aiUsed: false, reason: message };
  }
}
