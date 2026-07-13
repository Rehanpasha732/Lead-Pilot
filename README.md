# LeadPilot

AI-powered lead-response automation for small businesses.

- **Frontend** (repo root): React + Tailwind CSS + lucide-react, mock data.
- **Backend** (`server/`): Node 22 + TypeScript + Express 4 + Sequelize 6
  (PostgreSQL, schema `lead_pilot`) + JWT auth + Socket.IO + OpenAI.

## Run it

```bash
# frontend (http://localhost:5173)
npm install
npm run dev

# backend (http://localhost:4001)
cd server
npm install
npm run dev   # needs local Postgres; config in server/.env
```

## Backend overview

- `src/config/` — per-env DB config, Sequelize init (creates the
  `lead_pilot` schema, loads dynamic models, `alter` sync), OpenAI client.
- `src/dynamicModels/` — auto-loader; every `*.model.ts` in
  `dynamicModels/lead_pilot/` is discovered, registered and associated
  automatically (users, businesses, faqs, leads, conversations, messages, meetings).
- `src/services/ai.service.ts` — the ONLY place the AI is called; builds the
  prompt from the business's services, tone, rules and FAQ. Falls back to a
  canned reply when `OPENAI_API_KEY` is empty so dev works offline.
- Routes under `/api`: `auth` (signup/login/me), `businesses` (knowledge, FAQs,
  auto-send toggle), `leads` (list/stats/detail/status/regenerate),
  `messages` (approve/edit drafts), `meetings` (slots/book),
  `webhooks/lead` (public — n8n posts inbound lead messages here).
- Socket.IO: dashboards `join` their business room and receive
  `lead:update` + `stats:update` events on every change.

### The automation loop

`POST /api/webhooks/lead` (from n8n) → creates lead + conversation + message →
fetches the business knowledge → AI drafts a reply (`is_ai_draft: true`,
status `needs_approval`) → owner approves via
`POST /api/messages/:id/approve` (or it auto-sends when `auto_send` is on) →
meetings via `POST /api/meetings`.

## Screens

| Route | Screen |
| --- | --- |
| `/` | Public landing page (marketing layout) |
| `/signup`, `/login` | Mock auth — signup leads to onboarding |
| `/onboarding` | 3-step setup wizard (business knowledge, availability, channels) |
| `/app` | Dashboard — stats, auto-send mode toggle, recent leads |
| `/app/leads` | All leads with status filters and search |
| `/app/leads/:id` | Conversation view — chat thread, AI draft approval, book meeting |
| `/app/conversations` | All message threads |
| `/app/settings` | Business knowledge, reply mode, channels, billing |

## Where things live

- `src/data/mock.js` — mock data mirroring the PostgreSQL entities
  (business, faqs, leads, conversations/messages, meetings). Swap for API calls.
- `src/context/AppContext.jsx` — session state + mock mutations
  (approve draft, toggle auto-send, book meeting). Swap setters for API mutations.
- `src/components/` — reusable primitives (Button, Toggle, StatusBadge, ChatBubble, …).
- `src/layouts/` — marketing layout (navbar + footer) and app layout (sidebar).
- `src/pages/` — one file per screen.

## Core product behavior reflected in the UI

**Approve before send** is the default reply mode: the AI drafts a reply and the
owner approves it with one click (amber "Needs approval" everywhere). The
dashboard header and settings both expose the toggle to switch to **auto-send**
once the owner trusts the AI.
