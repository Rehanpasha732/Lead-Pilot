import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  Sparkles,
  CalendarCheck,
  BellRing,
  ArrowRight,
} from "lucide-react";
import { Card, Toggle } from "../components/ui.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { LeadRow } from "../components/LeadRow.jsx";
import { PageLoader, ErrorState, EmptyState } from "../components/states.jsx";
import { useBusiness, useStats, useLeads } from "../lib/queries.js";
import { businessApi, apiErrorMessage } from "../lib/api.js";
import { mapLead } from "../lib/mappers.js";

// The auto-send mode control — the core trust feature, kept visible
// on the dashboard header at all times.
export function ModeBadge() {
  const queryClient = useQueryClient();
  const { data: business } = useBusiness();

  const mutation = useMutation({
    mutationFn: businessApi.setAutoSend,
    onSuccess: (updated) => {
      queryClient.setQueryData(["business"], (old) =>
        old ? { ...old, auto_send: updated.auto_send } : updated
      );
    },
  });

  const on = Boolean(business?.auto_send);
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 ${
        on
          ? "border-emerald-200 bg-emerald-50"
          : "border-amber-200 bg-amber-50"
      }`}
    >
      <div>
        <p
          className={`text-sm font-medium ${
            on ? "text-emerald-800" : "text-amber-800"
          }`}
        >
          {on ? "Auto-send is on" : "Approve before send"}
        </p>
        <p className={`text-xs ${on ? "text-emerald-600" : "text-amber-600"}`}>
          {on
            ? "AI replies send instantly, no approval needed"
            : "You approve each AI reply before it sends"}
        </p>
      </div>
      <Toggle
        checked={on}
        onChange={(v) => mutation.mutate(v)}
        disabled={!business || mutation.isPending}
      />
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: business } = useBusiness();
  const stats = useStats();
  const leadsQuery = useLeads();

  const leads = (leadsQuery.data ?? []).map(mapLead);
  const s = stats.data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {business?.name ?? "Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here's what's happening with your leads today.
          </p>
        </div>
        <ModeBadge />
      </div>

      {/* Stats */}
      {stats.isError ? (
        <Card className="mt-6">
          <ErrorState
            message={apiErrorMessage(stats.error, "Couldn't load your stats.")}
            onRetry={() => stats.refetch()}
          />
        </Card>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            icon={Users}
            label="Leads today"
            value={stats.isLoading ? "—" : s.leads_today}
          />
          <StatCard
            icon={Sparkles}
            label="AI replied"
            value={stats.isLoading ? "—" : s.replied}
            sub="Replies sent to your leads"
          />
          <StatCard
            icon={CalendarCheck}
            label="Meetings booked"
            value={stats.isLoading ? "—" : s.meetings_booked}
            sub="Your key result this week"
            highlight="blue"
          />
          <StatCard
            icon={BellRing}
            label="Needs approval"
            value={stats.isLoading ? "—" : s.needs_approval}
            sub="Drafts waiting for your OK"
            highlight="amber"
          />
        </div>
      )}

      {/* Recent leads */}
      <Card className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5">
          <h2 className="text-sm font-semibold text-slate-900">Recent leads</h2>
          <button
            onClick={() => navigate("/app/leads")}
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            View all <ArrowRight size={14} />
          </button>
        </div>
        {leadsQuery.isLoading ? (
          <PageLoader label="Loading your leads…" />
        ) : leadsQuery.isError ? (
          <ErrorState
            message={apiErrorMessage(leadsQuery.error, "Couldn't load your leads.")}
            onRetry={() => leadsQuery.refetch()}
          />
        ) : leads.length === 0 ? (
          <EmptyState>
            No leads yet — they'll appear here the moment someone messages
            your business.
          </EmptyState>
        ) : (
          <div className="divide-y divide-slate-100">
            {leads.slice(0, 6).map((lead) => (
              <LeadRow
                key={lead.id}
                lead={lead}
                onClick={() => navigate(`/app/leads/${lead.id}`)}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
