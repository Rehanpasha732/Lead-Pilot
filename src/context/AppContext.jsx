import { createContext, useContext, useState } from "react";
import {
  business as seedBusiness,
  faqs as seedFaqs,
  channels as seedChannels,
  leads as seedLeads,
  conversations as seedConversations,
} from "../data/mock.js";

// Holds the mock "server state" for the session so screens stay in sync
// (e.g. toggling auto-send in settings updates the dashboard badge, and
// approving a draft moves the lead to "replied"). Swap the setters for
// API mutations later — component code won't need to change.
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [business, setBusiness] = useState(seedBusiness);
  const [faqs, setFaqs] = useState(seedFaqs);
  const [channels, setChannels] = useState(seedChannels);
  const [leads, setLeads] = useState(seedLeads);
  const [conversations, setConversations] = useState(seedConversations);

  const setAutoSend = (on) => setBusiness((b) => ({ ...b, autoSend: on }));

  const toggleChannel = (key) =>
    setChannels((cs) =>
      cs.map((c) => (c.key === key ? { ...c, connected: !c.connected } : c))
    );

  const updateLeadStatus = (leadId, status) =>
    setLeads((ls) => ls.map((l) => (l.id === leadId ? { ...l, status } : l)));

  const approveDraft = (leadId, text) => {
    setConversations((cs) => {
      const conv = cs[leadId];
      if (!conv?.draft) return cs;
      return {
        ...cs,
        [leadId]: {
          ...conv,
          draft: null,
          messages: [
            ...conv.messages,
            {
              id: `msg_${Date.now()}`,
              sender: "ai",
              text: text ?? conv.draft,
              at: new Date().toISOString(),
            },
          ],
        },
      };
    });
    updateLeadStatus(leadId, "replied");
  };

  const updateDraft = (leadId, text) =>
    setConversations((cs) => ({
      ...cs,
      [leadId]: { ...cs[leadId], draft: text },
    }));

  const bookMeeting = (leadId) => updateLeadStatus(leadId, "meeting_booked");

  const value = {
    business,
    setBusiness,
    setAutoSend,
    faqs,
    setFaqs,
    channels,
    toggleChannel,
    leads,
    conversations,
    approveDraft,
    updateDraft,
    bookMeeting,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
