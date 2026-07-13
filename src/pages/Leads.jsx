import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Card, Input } from "../components/ui.jsx";
import { LeadRow } from "../components/LeadRow.jsx";
import { PageLoader, ErrorState, EmptyState } from "../components/states.jsx";
import { useLeads } from "../lib/queries.js";
import { apiErrorMessage } from "../lib/api.js";
import { mapLead } from "../lib/mappers.js";

const filters = [
  { key: "all", label: "All" },
  { key: "needs_approval", label: "Needs approval" },
  { key: "replied", label: "Replied" },
  { key: "meeting_booked", label: "Meeting booked" },
  { key: "closed", label: "Closed" },
];

export default function Leads() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  // Status filtering happens server-side (?status=), search client-side.
  const leadsQuery = useLeads(filter === "all" ? undefined : filter);

  const visible = (leadsQuery.data ?? [])
    .map(mapLead)
    .filter(
      (l) =>
        query === "" ||
        l.name.toLowerCase().includes(query.toLowerCase()) ||
        l.preview.toLowerCase().includes(query.toLowerCase())
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Leads
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Everyone who has contacted your business, across every channel.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                filter === f.key
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-300 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            className="pl-9"
            placeholder="Search leads"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        {leadsQuery.isLoading ? (
          <PageLoader label="Loading leads…" />
        ) : leadsQuery.isError ? (
          <ErrorState
            message={apiErrorMessage(leadsQuery.error, "Couldn't load leads.")}
            onRetry={() => leadsQuery.refetch()}
          />
        ) : visible.length === 0 ? (
          <EmptyState>No leads match this filter yet.</EmptyState>
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((lead) => (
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
