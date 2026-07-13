import { Sparkles, Check, AlertCircle, Clock } from "lucide-react";

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

// Whether an approved reply actually reached the lead on their channel.
function DeliveryMark({ message }) {
  if (message.delivery === "sent") {
    return (
      <span className="inline-flex items-center gap-0.5" title="Delivered">
        <Check size={12} />
      </span>
    );
  }
  if (message.delivery === "failed") {
    return (
      <span
        className="inline-flex items-center gap-1 text-amber-200"
        title={message.deliveryError || "Could not be delivered"}
      >
        <AlertCircle size={11} /> not delivered
      </span>
    );
  }
  if (message.delivery === "pending") {
    return (
      <span
        className="inline-flex items-center gap-1"
        title={message.deliveryError || "Waiting to be delivered"}
      >
        <Clock size={11} /> not sent
      </span>
    );
  }
  return null;
}

// Lead messages sit on the left; business/AI replies on the right.
export function ChatBubble({ message }) {
  const fromLead = message.sender === "lead";
  return (
    <div className={`flex ${fromLead ? "justify-start" : "justify-end"}`}>
      <div
        className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          fromLead
            ? "bg-slate-100 text-slate-800 rounded-bl-md"
            : "bg-blue-600 text-white rounded-br-md"
        }`}
      >
        <p className="whitespace-pre-wrap">{message.text}</p>
        <div
          className={`mt-1 flex items-center gap-1.5 text-[11px] ${
            fromLead ? "text-slate-400" : "text-blue-100"
          }`}
        >
          {!fromLead && message.sender === "ai" && (
            <span className="inline-flex items-center gap-1">
              <Sparkles size={11} /> AI reply
            </span>
          )}
          <span>{formatTime(message.at)}</span>
          {!fromLead && <DeliveryMark message={message} />}
        </div>
      </div>
    </div>
  );
}
