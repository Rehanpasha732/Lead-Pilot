// Mock data shaped to match the backend data model (PostgreSQL).
// Each object mirrors what the real API will return, so wiring in
// live endpoints later is a matter of swapping these constants for fetches.

export const business = {
  id: "biz_01",
  name: "Bayside Realty",
  type: "real_estate",
  services:
    "Residential sales and rentals in the Bayside area.\n- 2-bed apartments: $380k–$450k\n- 3-bed family homes: $520k–$680k\n- Rentals: $1,800–$3,200/month\n- Free property valuation for sellers",
  tone: "friendly",
  rules:
    "Never quote an exact price — always give a range. Always offer to book a viewing. If asked about mortgages, suggest speaking to our partner broker.",
  autoSend: false, // false = approve before send (default), true = auto-send
  plan: {
    name: "Growth",
    price: 49,
    leadsIncluded: 500,
    leadsUsed: 143,
    renewsOn: "2026-08-01",
  },
};

export const faqs = [
  {
    id: "faq_01",
    businessId: "biz_01",
    question: "Do you charge buyers any fees?",
    answer: "No — our fees are paid by the seller. Buying with us is free.",
  },
  {
    id: "faq_02",
    businessId: "biz_01",
    question: "Can I view a property on weekends?",
    answer: "Yes, we do viewings on Saturdays 9am–4pm and Sundays by request.",
  },
  {
    id: "faq_03",
    businessId: "biz_01",
    question: "How long does a sale usually take?",
    answer: "Most of our sales complete within 6–10 weeks of an accepted offer.",
  },
];

export const channels = [
  {
    id: "ch_website",
    key: "website",
    name: "Website form",
    description: "Capture leads from the contact form on your site.",
    connected: true,
  },
  {
    id: "ch_whatsapp",
    key: "whatsapp",
    name: "WhatsApp",
    description: "Reply to WhatsApp messages automatically.",
    connected: true,
  },
  {
    id: "ch_instagram",
    key: "instagram",
    name: "Instagram",
    description: "Handle Instagram DMs from your business account.",
    connected: false,
  },
];

// Lead.status: "needs_approval" | "replied" | "meeting_booked" | "closed"
export const leads = [
  {
    id: "lead_01",
    businessId: "biz_01",
    name: "Sarah Mitchell",
    channel: "whatsapp",
    source: "WhatsApp business number",
    firstContactAt: "2026-07-06T09:42:00",
    status: "needs_approval",
    preview: "Hi! Is the 2-bed apartment on Cedar Lane still available?",
  },
  {
    id: "lead_02",
    businessId: "biz_01",
    name: "Tom Bennett",
    channel: "website",
    source: "Contact form — baysiderealty.com",
    firstContactAt: "2026-07-06T08:15:00",
    status: "needs_approval",
    preview: "Looking to sell my 3-bed house, what would it be worth?",
  },
  {
    id: "lead_03",
    businessId: "biz_01",
    name: "Priya Sharma",
    channel: "instagram",
    source: "Instagram DM",
    firstContactAt: "2026-07-06T07:58:00",
    status: "replied",
    preview: "Saw your post about the Harbour View listing — is it pet friendly?",
  },
  {
    id: "lead_04",
    businessId: "biz_01",
    name: "James Okafor",
    channel: "website",
    source: "Google ads landing page",
    firstContactAt: "2026-07-05T16:30:00",
    status: "meeting_booked",
    preview: "I'd like to view the family home on Elm Street this week.",
  },
  {
    id: "lead_05",
    businessId: "biz_01",
    name: "Elena Rodriguez",
    channel: "whatsapp",
    source: "WhatsApp business number",
    firstContactAt: "2026-07-05T11:20:00",
    status: "replied",
    preview: "What rentals do you have under $2,500 a month?",
  },
  {
    id: "lead_06",
    businessId: "biz_01",
    name: "Aisha Khan",
    channel: "instagram",
    source: "Instagram DM",
    firstContactAt: "2026-07-04T14:05:00",
    status: "meeting_booked",
    preview: "Interested in the new build near the marina.",
  },
  {
    id: "lead_07",
    businessId: "biz_01",
    name: "Mark Davis",
    channel: "website",
    source: "Contact form — baysiderealty.com",
    firstContactAt: "2026-07-02T10:12:00",
    status: "closed",
    preview: "Just comparing agents for now, thanks.",
  },
];

// One conversation per lead; messages ordered oldest → newest.
// Message.sender: "lead" | "ai" | "owner". Draft replies live in
// conversation.draft until approved (mirrors the n8n workflow output).
export const conversations = {
  lead_01: {
    id: "conv_01",
    leadId: "lead_01",
    messages: [
      {
        id: "msg_01",
        sender: "lead",
        text: "Hi! Is the 2-bed apartment on Cedar Lane still available?",
        at: "2026-07-06T09:42:00",
      },
    ],
    draft:
      "Hi Sarah! Yes, the 2-bed on Cedar Lane is still available — it's in the $380k–$450k range depending on final negotiations. It's a lovely bright apartment with a renovated kitchen. Would you like to book a viewing this week? I have slots on Wednesday and Saturday morning.",
  },
  lead_02: {
    id: "conv_02",
    leadId: "lead_02",
    messages: [
      {
        id: "msg_02",
        sender: "lead",
        text: "Looking to sell my 3-bed house, what would it be worth?",
        at: "2026-07-06T08:15:00",
      },
    ],
    draft:
      "Hi Tom! Great to hear from you. 3-bed family homes in our area typically sell in the $520k–$680k range, but it really depends on the street, condition and garden. We offer a free, no-obligation valuation — shall I book you in? I have availability Thursday afternoon.",
  },
  lead_03: {
    id: "conv_03",
    leadId: "lead_03",
    messages: [
      {
        id: "msg_03",
        sender: "lead",
        text: "Saw your post about the Harbour View listing — is it pet friendly?",
        at: "2026-07-06T07:58:00",
      },
      {
        id: "msg_04",
        sender: "ai",
        text: "Hi Priya! Yes — Harbour View welcomes cats and small dogs (the building has a pet policy for larger breeds). It's a great spot for pet owners with the waterfront walk right outside. Want me to set up a viewing?",
        at: "2026-07-06T07:58:40",
      },
      {
        id: "msg_05",
        sender: "lead",
        text: "That's great! Maybe next week, I'll check my schedule.",
        at: "2026-07-06T08:10:00",
      },
    ],
    draft: null,
  },
  lead_04: {
    id: "conv_04",
    leadId: "lead_04",
    messages: [
      {
        id: "msg_06",
        sender: "lead",
        text: "I'd like to view the family home on Elm Street this week.",
        at: "2026-07-05T16:30:00",
      },
      {
        id: "msg_07",
        sender: "ai",
        text: "Hi James! Happy to arrange that. The Elm Street home is available for viewings Wednesday–Saturday. How does Thursday at 3:00pm sound?",
        at: "2026-07-05T16:30:35",
      },
      {
        id: "msg_08",
        sender: "lead",
        text: "Thursday 3pm works perfectly.",
        at: "2026-07-05T17:02:00",
      },
      {
        id: "msg_09",
        sender: "ai",
        text: "Booked! You'll get a calendar invite shortly. See you Thursday at 3:00pm at 42 Elm Street. 📅",
        at: "2026-07-05T17:02:30",
      },
    ],
    draft: null,
  },
  lead_05: {
    id: "conv_05",
    leadId: "lead_05",
    messages: [
      {
        id: "msg_10",
        sender: "lead",
        text: "What rentals do you have under $2,500 a month?",
        at: "2026-07-05T11:20:00",
      },
      {
        id: "msg_11",
        sender: "ai",
        text: "Hi Elena! We have several rentals in the $1,800–$2,500 range right now, including a 1-bed near the marina and two 2-beds in the town centre. Would you like me to send details, or book you a viewing?",
        at: "2026-07-05T11:20:30",
      },
    ],
    draft: null,
  },
  lead_06: {
    id: "conv_06",
    leadId: "lead_06",
    messages: [
      {
        id: "msg_12",
        sender: "lead",
        text: "Interested in the new build near the marina.",
        at: "2026-07-04T14:05:00",
      },
      {
        id: "msg_13",
        sender: "ai",
        text: "Hi Aisha! The marina new builds are proving popular — 2- and 3-bed units in the $420k–$610k range. The show home is open this week. Shall I reserve you a slot?",
        at: "2026-07-04T14:05:28",
      },
      {
        id: "msg_14",
        sender: "lead",
        text: "Yes please, Saturday morning if possible.",
        at: "2026-07-04T15:40:00",
      },
      {
        id: "msg_15",
        sender: "ai",
        text: "Done — Saturday at 10:00am at the marina show home. Calendar invite on its way!",
        at: "2026-07-04T15:40:25",
      },
    ],
    draft: null,
  },
  lead_07: {
    id: "conv_07",
    leadId: "lead_07",
    messages: [
      {
        id: "msg_16",
        sender: "lead",
        text: "Just comparing agents for now, thanks.",
        at: "2026-07-02T10:12:00",
      },
      {
        id: "msg_17",
        sender: "ai",
        text: "No problem at all, Mark — happy to help whenever you're ready. If it's useful, we offer a free valuation with no obligation. Good luck with the search!",
        at: "2026-07-02T10:12:30",
      },
    ],
    draft: null,
  },
};

export const meetings = [
  {
    id: "mtg_01",
    leadId: "lead_04",
    title: "Viewing — 42 Elm Street",
    at: "2026-07-09T15:00:00",
    status: "confirmed",
  },
  {
    id: "mtg_02",
    leadId: "lead_06",
    title: "Show home visit — Marina new builds",
    at: "2026-07-11T10:00:00",
    status: "confirmed",
  },
];

// Available slots offered by the (mock) connected calendar.
export const availableSlots = [
  { id: "slot_01", label: "Tue 8 Jul", time: "10:00am" },
  { id: "slot_02", label: "Tue 8 Jul", time: "2:30pm" },
  { id: "slot_03", label: "Wed 9 Jul", time: "11:00am" },
  { id: "slot_04", label: "Thu 10 Jul", time: "9:30am" },
  { id: "slot_05", label: "Thu 10 Jul", time: "4:00pm" },
  { id: "slot_06", label: "Sat 12 Jul", time: "10:30am" },
];

export const stats = {
  leadsToday: 12,
  aiReplied: 9,
  meetingsBooked: 4,
  needsApproval: 2,
};
