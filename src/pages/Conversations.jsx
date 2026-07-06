import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Card, Avatar } from "../components/ui.jsx";
import { StatusBadge, ChannelIcon } from "../components/badges.jsx";
import { useApp } from "../context/AppContext.jsx";

function lastMessage(conv) {
  return conv.messages[conv.messages.length - 1];
}

export default function Conversations() {
  const navigate = useNavigate();
  const { leads, conversations } = useApp();

  // Sort by most recent activity, drafts pending approval first.
  const rows = leads
    .map((lead) => ({ lead, conv: conversations[lead.id] }))
    .filter((r) => r.conv)
    .sort((a, b) => {
      if (!!b.conv.draft !== !!a.conv.draft) return b.conv.draft ? 1 : -1;
      return (
        new Date(lastMessage(b.conv).at) - new Date(lastMessage(a.conv).at)
      );
    });

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Conversations
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Every message thread between your leads and the AI.
      </p>

      <Card className="mt-6 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {rows.map(({ lead, conv }) => {
            const last = lastMessage(conv);
            return (
              <button
                key={lead.id}
                onClick={() => navigate(`/app/leads/${lead.id}`)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer sm:gap-4 sm:px-5"
              >
                <Avatar name={lead.name} />
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-medium text-slate-900">
                    {lead.name}
                  </span>
                  {conv.draft ? (
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-amber-700">
                      <Sparkles size={13} className="shrink-0" />
                      <span className="truncate">
                        Draft ready: “{conv.draft}”
                      </span>
                    </p>
                  ) : (
                    <p className="mt-0.5 truncate text-sm text-slate-500">
                      {last.sender === "lead" ? "" : "You: "}
                      {last.text}
                    </p>
                  )}
                </div>
                <div className="hidden sm:block">
                  <ChannelIcon channel={lead.channel} />
                </div>
                <StatusBadge status={lead.status} />
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
