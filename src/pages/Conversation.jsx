import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Sparkles,
  Pencil,
  Send,
  RefreshCw,
  CalendarPlus,
  Check,
  X,
} from "lucide-react";
import { Button, Card, Textarea, Avatar } from "../components/ui.jsx";
import { StatusBadge, ChannelIcon } from "../components/badges.jsx";
import { ChatBubble } from "../components/ChatBubble.jsx";
import {
  PageLoader,
  ErrorState,
  InlineError,
  Spinner,
} from "../components/states.jsx";
import { useLead, useSlots } from "../lib/queries.js";
import { leadsApi, messagesApi, meetingsApi, apiErrorMessage } from "../lib/api.js";
import { mapLead, splitConversation, mapSlot } from "../lib/mappers.js";

function formatDateTime(iso) {
  return new Date(iso).toLocaleString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Invalidate everything a lead mutation can touch.
function useLeadInvalidation(leadId) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["lead", leadId] });
    queryClient.invalidateQueries({ queryKey: ["leads"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
  };
}

// Editable AI draft awaiting the owner's one-click approval —
// the heart of "approve before send" mode.
function DraftPanel({ leadId, draft }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(draft.body);
  const invalidate = useLeadInvalidation(leadId);

  // "Approve & send": untouched drafts approve as-is; edited drafts go
  // through the edit endpoint (which updates the body, then sends).
  const approve = useMutation({
    mutationFn: () =>
      text.trim() !== draft.body.trim()
        ? messagesApi.edit(draft.id, text.trim())
        : messagesApi.approve(draft.id),
    onSuccess: invalidate,
  });

  const regenerate = useMutation({
    mutationFn: () => leadsApi.regenerate(leadId),
    onSuccess: (newDraft) => {
      setText(newDraft.body);
      setEditing(false);
      invalidate();
    },
  });

  const busy = approve.isPending || regenerate.isPending;
  const error = approve.error || regenerate.error;

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/70 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
          <Sparkles size={12} /> AI draft — waiting for your approval
        </span>
      </div>
      {editing ? (
        <Textarea
          className="mt-3 bg-white"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
      ) : (
        <p className="mt-3 rounded-lg border border-amber-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
          {text}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button onClick={() => approve.mutate()} disabled={busy || !text.trim()}>
          {approve.isPending ? <Spinner size={14} /> : <Send size={14} />}
          Approve & send
        </Button>
        {editing ? (
          <Button variant="secondary" onClick={() => setEditing(false)} disabled={busy}>
            <Check size={14} /> Done editing
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setEditing(true)} disabled={busy}>
            <Pencil size={14} /> Edit
          </Button>
        )}
        <Button variant="ghost" onClick={() => regenerate.mutate()} disabled={busy}>
          <RefreshCw size={14} className={regenerate.isPending ? "animate-spin" : ""} />
          {regenerate.isPending ? "Rewriting…" : "Regenerate"}
        </Button>
      </div>
      {error && (
        <div className="mt-2">
          <InlineError>{apiErrorMessage(error)}</InlineError>
        </div>
      )}
      <p className="mt-2 text-xs text-amber-700">
        Nothing sends until you approve it. Tip: turn on auto-send in settings
        once you trust the replies.
      </p>
    </div>
  );
}

function BookMeetingPanel({ lead, onClose }) {
  const [picked, setPicked] = useState(null);
  const [booked, setBooked] = useState(false);
  const slotsQuery = useSlots(true);
  const invalidate = useLeadInvalidation(lead.id);

  const book = useMutation({
    mutationFn: () => meetingsApi.book(lead.id, picked),
    onSuccess: () => {
      setBooked(true);
      invalidate();
    },
  });

  const slots = (slotsQuery.data ?? []).map(mapSlot);

  if (booked) {
    const slot = slots.find((s) => s.id === picked);
    return (
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-center">
        <Check size={20} className="mx-auto text-blue-600" />
        <p className="mt-2 text-sm font-medium text-blue-800">
          Meeting booked for {slot?.label} at {slot?.time}
        </p>
        <p className="mt-1 text-xs text-blue-600">
          A calendar invite is on its way to {lead.name.split(" ")[0]}.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-900">Pick a slot</p>
        <button
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          aria-label="Close slot picker"
        >
          <X size={14} />
        </button>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Times come from your connected calendar.
      </p>
      {slotsQuery.isLoading ? (
        <PageLoader label="Loading slots…" />
      ) : slotsQuery.isError ? (
        <ErrorState
          message={apiErrorMessage(slotsQuery.error, "Couldn't load slots.")}
          onRetry={() => slotsQuery.refetch()}
        />
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {slots.slice(0, 8).map((s) => (
            <button
              key={s.id}
              onClick={() => setPicked(s.id)}
              className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors cursor-pointer ${
                picked === s.id
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {s.label}
              <span className="block text-[11px] font-normal text-slate-400">
                {s.time}
              </span>
            </button>
          ))}
        </div>
      )}
      {book.error && (
        <div className="mt-2">
          <InlineError>{apiErrorMessage(book.error)}</InlineError>
        </div>
      )}
      <Button
        className="mt-3 w-full"
        disabled={!picked || book.isPending}
        onClick={() => book.mutate()}
      >
        {book.isPending && <Spinner size={14} />}
        Confirm booking
      </Button>
    </div>
  );
}

function LeadDetails({ lead, meeting }) {
  const [showSlots, setShowSlots] = useState(false);

  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <Avatar name={lead.name} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-slate-900">
            {lead.name}
          </p>
          <StatusBadge status={lead.status} />
        </div>
      </div>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Channel</dt>
          <dd>
            <ChannelIcon channel={lead.channel} />
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-slate-500">Source</dt>
          <dd className="text-right text-slate-700">{lead.source}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">First contact</dt>
          <dd className="text-slate-700">{formatDateTime(lead.firstContactAt)}</dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-slate-100 pt-5">
        {meeting ? (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
            <p className="text-xs font-medium text-blue-800">Upcoming meeting</p>
            <p className="mt-1 text-sm text-blue-900">
              Meeting with {lead.name}
            </p>
            <p className="text-xs text-blue-600">
              {formatDateTime(meeting.slot_time)}
            </p>
          </div>
        ) : showSlots ? (
          <BookMeetingPanel lead={lead} onClose={() => setShowSlots(false)} />
        ) : (
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => setShowSlots(true)}
          >
            <CalendarPlus size={15} /> Book meeting
          </Button>
        )}
      </div>
    </Card>
  );
}

export default function Conversation() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const leadQuery = useLead(leadId);

  if (leadQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageLoader label="Loading conversation…" />
      </div>
    );
  }

  if (leadQuery.isError || !leadQuery.data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 text-center sm:px-6">
        <ErrorState
          message={apiErrorMessage(
            leadQuery.error,
            "This lead could not be found."
          )}
          onRetry={() => leadQuery.refetch()}
        />
        <Button
          variant="secondary"
          className="mt-2"
          onClick={() => navigate("/app/leads")}
        >
          Back to leads
        </Button>
      </div>
    );
  }

  const apiLead = leadQuery.data;
  const lead = mapLead(apiLead);
  const { thread, draft } = splitConversation(apiLead);
  const meeting = (apiLead.meetings ?? []).find((m) => m.status === "booked");

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Chat thread */}
        <Card className="flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
            <Avatar name={lead.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {lead.name}
              </p>
              <ChannelIcon channel={lead.channel} />
            </div>
            <StatusBadge status={lead.status} />
          </div>

          <div className="scroll-thin flex-1 space-y-3 overflow-y-auto p-4 sm:p-5 min-h-[280px] max-h-[55vh]">
            {thread.map((m) => (
              <ChatBubble key={m.id} message={m} />
            ))}
          </div>

          {draft && (
            <DraftPanel
              key={`${draft.id}:${draft.updated_at}`}
              leadId={lead.id}
              draft={draft}
            />
          )}
        </Card>

        {/* Side panel */}
        <div className="order-first lg:order-none">
          <LeadDetails lead={lead} meeting={meeting} />
        </div>
      </div>
    </div>
  );
}
