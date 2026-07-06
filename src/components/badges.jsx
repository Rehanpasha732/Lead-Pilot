import { Globe, Instagram, MessageCircle } from "lucide-react";

// Status badge — colors match the lead lifecycle in the data model.
const statusConfig = {
  needs_approval: {
    label: "Needs approval",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  replied: {
    label: "Replied",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  meeting_booked: {
    label: "Meeting booked",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  closed: {
    label: "Closed",
    className: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
  },
};

export function StatusBadge({ status }) {
  const c = statusConfig[status] ?? statusConfig.closed;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${c.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

const channelConfig = {
  website: { label: "Website", Icon: Globe, className: "text-slate-500" },
  whatsapp: { label: "WhatsApp", Icon: MessageCircle, className: "text-emerald-600" },
  instagram: { label: "Instagram", Icon: Instagram, className: "text-pink-600" },
};

export function ChannelIcon({ channel, withLabel = true, size = 14 }) {
  const c = channelConfig[channel] ?? channelConfig.website;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
      <c.Icon size={size} className={c.className} />
      {withLabel && c.label}
    </span>
  );
}
