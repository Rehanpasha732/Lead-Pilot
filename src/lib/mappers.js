// Maps backend records (snake_case) to the shapes the presentational
// components already expect, so the UI code stays untouched.

export const mapLead = (l) => ({
  id: l.id,
  name: l.name,
  channel: l.channel,
  source: l.source ?? "—",
  firstContactAt: l.first_contact,
  status: l.status,
  preview: l.preview ?? "",
});

// A lead detail from GET /api/leads/:id carries conversations[0].messages.
// Splits it into the visible thread + the pending AI draft (if any).
export function splitConversation(apiLead) {
  const conv = apiLead.conversations?.[0];
  const msgs = [...(conv?.messages ?? [])].sort(
    (a, b) => new Date(a.created_at) - new Date(b.created_at)
  );

  const draft = msgs.find((m) => m.is_ai_draft) ?? null;
  const thread = msgs
    .filter((m) => !m.is_ai_draft)
    .map((m) => ({
      id: m.id,
      sender: m.sender === "lead" ? "lead" : "ai",
      text: m.body,
      at: m.created_at,
      delivery: m.sender === "lead" ? null : m.delivery_status,
      deliveryError: m.delivery_error,
    }));

  return { thread, draft };
}

export const mapSlot = (s) => {
  const d = new Date(s.slot_time);
  return {
    id: s.slot_time,
    label: d.toLocaleDateString([], {
      weekday: "short",
      day: "numeric",
      month: "short",
    }),
    time: d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
  };
};

// Billing display metadata per backend plan key (billing itself is
// still mock — there's no payments backend yet).
export const PLAN_META = {
  starter: { name: "Starter", price: 19, leadsIncluded: 100 },
  growth: { name: "Growth", price: 49, leadsIncluded: 500 },
  scale: { name: "Scale", price: 99, leadsIncluded: 2000 },
};

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const TONES = [
  { key: "friendly", label: "Friendly" },
  { key: "formal", label: "Formal" },
  { key: "short_direct", label: "Short & direct" },
];
