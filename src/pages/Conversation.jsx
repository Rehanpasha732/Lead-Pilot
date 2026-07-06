import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import { useApp } from "../context/AppContext.jsx";
import { availableSlots, meetings } from "../data/mock.js";

function formatDateTime(iso) {
  return new Date(iso).toLocaleString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Editable AI draft awaiting the owner's one-click approval —
// the heart of "approve before send" mode.
function DraftPanel({ lead, conversation }) {
  const { approveDraft, updateDraft } = useApp();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(conversation.draft);
  const [regenerating, setRegenerating] = useState(false);

  const regenerate = () => {
    setRegenerating(true);
    // Mock: a real call would re-run the AI workflow.
    setTimeout(() => {
      const alt = `${conversation.draft.split(".")[0]}. Happy to share more details or set up a quick call — which works better for you?`;
      setText(alt);
      updateDraft(lead.id, alt);
      setRegenerating(false);
    }, 700);
  };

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
        <Button onClick={() => approveDraft(lead.id, text)}>
          <Send size={14} /> Approve & send
        </Button>
        {editing ? (
          <Button variant="secondary" onClick={() => { updateDraft(lead.id, text); setEditing(false); }}>
            <Check size={14} /> Done editing
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Pencil size={14} /> Edit
          </Button>
        )}
        <Button variant="ghost" onClick={regenerate} disabled={regenerating}>
          <RefreshCw size={14} className={regenerating ? "animate-spin" : ""} />
          {regenerating ? "Rewriting…" : "Regenerate"}
        </Button>
      </div>
      <p className="mt-2 text-xs text-amber-700">
        Nothing sends until you approve it. Tip: turn on auto-send in settings
        once you trust the replies.
      </p>
    </div>
  );
}

function BookMeetingPanel({ lead, onClose }) {
  const { bookMeeting } = useApp();
  const [picked, setPicked] = useState(null);
  const [booked, setBooked] = useState(false);

  const confirm = () => {
    bookMeeting(lead.id);
    setBooked(true);
  };

  if (booked) {
    const slot = availableSlots.find((s) => s.id === picked);
    return (
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-center">
        <Check size={20} className="mx-auto text-blue-600" />
        <p className="mt-2 text-sm font-medium text-blue-800">
          Meeting booked for {slot.label} at {slot.time}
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
      <div className="mt-3 grid grid-cols-2 gap-2">
        {availableSlots.map((s) => (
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
      <Button className="mt-3 w-full" disabled={!picked} onClick={confirm}>
        Confirm booking
      </Button>
    </div>
  );
}

function LeadDetails({ lead }) {
  const [showSlots, setShowSlots] = useState(false);
  const meeting = meetings.find((m) => m.leadId === lead.id);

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
        {meeting && lead.status === "meeting_booked" ? (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
            <p className="text-xs font-medium text-blue-800">Upcoming meeting</p>
            <p className="mt-1 text-sm text-blue-900">{meeting.title}</p>
            <p className="text-xs text-blue-600">{formatDateTime(meeting.at)}</p>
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
  const { leads, conversations } = useApp();

  const lead = leads.find((l) => l.id === leadId);
  const conversation = conversations[leadId];

  if (!lead || !conversation) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 text-center sm:px-6">
        <p className="text-sm text-slate-500">This lead could not be found.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate("/app/leads")}>
          Back to leads
        </Button>
      </div>
    );
  }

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
            {conversation.messages.map((m) => (
              <ChatBubble key={m.id} message={m} />
            ))}
          </div>

          {conversation.draft && (
            <DraftPanel lead={lead} conversation={conversation} />
          )}
        </Card>

        {/* Side panel */}
        <div className="order-first lg:order-none">
          <LeadDetails lead={lead} />
        </div>
      </div>
    </div>
  );
}
