# LeadPilot — UI

AI-powered lead-response automation for small businesses. This is the frontend
(React + Tailwind CSS + lucide-react) with hardcoded mock data shaped like the
real data model, so a backend (n8n + PostgreSQL + AI) can be wired in later.

## Run it

```bash
npm install
npm run dev
```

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
