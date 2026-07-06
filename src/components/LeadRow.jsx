import { Avatar } from "./ui.jsx";
import { StatusBadge, ChannelIcon } from "./badges.jsx";

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diff / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function LeadRow({ lead, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer sm:gap-4 sm:px-5"
    >
      <Avatar name={lead.name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-slate-900">
            {lead.name}
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline">
            {timeAgo(lead.firstContactAt)}
          </span>
        </div>
        <p className="mt-0.5 truncate text-sm text-slate-500">{lead.preview}</p>
      </div>
      <div className="hidden sm:block">
        <ChannelIcon channel={lead.channel} />
      </div>
      <StatusBadge status={lead.status} />
    </button>
  );
}
