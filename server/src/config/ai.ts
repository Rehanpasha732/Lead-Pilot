import "dotenv/config";
import OpenAI from "openai";

/**
 * The AI provider is chosen by AI_PROVIDER in .env — "gemini" (free
 * tier), "openai", or "groq". Everything above this file (prompt,
 * knowledge, drafts) stays identical whichever one is active, so
 * switching providers is a one-line env change.
 */
export type AiProvider = "gemini" | "openai" | "groq";

export const provider = (process.env.AI_PROVIDER || "gemini") as AiProvider;

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models";

const keys: Record<AiProvider, string | undefined> = {
  gemini: process.env.GEMINI_API_KEY,
  openai: process.env.OPENAI_API_KEY,
  groq: process.env.GROQ_API_KEY,
};

const defaultModels: Record<AiProvider, string> = {
  gemini: "gemini-3-flash-preview",
  openai: "gpt-4o-mini",
  groq: "llama-3.3-70b-versatile",
};

export const hasAiKey = (): boolean => Boolean(keys[provider]);

const model = () => process.env.AI_MODEL || defaultModels[provider];

// OpenAI + Groq share the same chat-completions API shape, so one
// client covers both (Groq just needs its own base URL).
const openAiCompatible = () =>
  new OpenAI({
    apiKey: keys[provider] || "missing-key",
    baseURL:
      provider === "groq" ? "https://api.groq.com/openai/v1" : undefined,
  });

/**
 * Sends a system prompt + the lead's message and returns the reply text.
 * Throws on failure — callers decide what to do (ai.service falls back
 * to a safe draft so a lead is never lost).
 */
export async function generateChat(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  if (provider === "gemini") {
    const res = await fetch(`${GEMINI_ENDPOINT}/${model()}:generateContent`, {
      method: "POST",
      headers: {
        "x-goog-api-key": keys.gemini as string,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2000 },
      }),
    });

    const body: any = await res.json();
    if (!res.ok) {
      throw new Error(
        `Gemini ${res.status}: ${body?.error?.message || "request failed"}`
      );
    }
    // Skip "thought" parts that reasoning models emit alongside the answer.
    const parts = body?.candidates?.[0]?.content?.parts ?? [];
    return parts
      .filter((p: any) => p?.text && !p.thought)
      .map((p: any) => p.text)
      .join("")
      .trim();
  }

  const completion = await openAiCompatible().chat.completions.create({
    model: model(),
    temperature: 0.7,
    max_tokens: 400,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
  });
  return completion.choices[0]?.message?.content?.trim() || "";
}
