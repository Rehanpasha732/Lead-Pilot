import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Card, Avatar } from "../components/ui.jsx";
import { StatusBadge, ChannelIcon } from "../components/badges.jsx";
import { PageLoader, ErrorState, EmptyState } from "../components/states.jsx";
import { useLeads } from "../lib/queries.js";
import { apiErrorMessage } from "../lib/api.js";
import { mapLead } from "../lib/mappers.js";

export default function Conversations() {
  const navigate = useNavigate();
  const leadsQuery = useLeads();

  // Pending approvals first, then most recent contact.
  const rows = (leadsQuery.data ?? []).map(mapLead).sort((a, b) => {
    const aDraft = a.status === "needs_approval";
    const bDraft = b.status === "needs_approval";
    if (aDraft !== bDraft) return aDraft ? -1 : 1;
    return new Date(b.firstContactAt) - new Date(a.firstContactAt);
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
        {leadsQuery.isLoading ? (
          <PageLoader label="Loading conversations…" />
        ) : leadsQuery.isError ? (
          <ErrorState
            message={apiErrorMessage(
              leadsQuery.error,
              "Couldn't load conversations."
            )}
            onRetry={() => leadsQuery.refetch()}
          />
        ) : rows.length === 0 ? (
          <EmptyState>
            No conversations yet — new leads will start threads here.
          </EmptyState>
        ) : (
          <div className="divide-y divide-slate-100">
            {rows.map((lead) => (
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
                  {lead.status === "needs_approval" ? (
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-amber-700">
                      <Sparkles size={13} className="shrink-0" />
                      <span className="truncate">
                        AI draft waiting for your approval
                      </span>
                    </p>
                  ) : (
                    <p className="mt-0.5 truncate text-sm text-slate-500">
                      {lead.preview}
                    </p>
                  )}
                </div>
                <div className="hidden sm:block">
                  <ChannelIcon channel={lead.channel} />
                </div>
                <StatusBadge status={lead.status} />
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
