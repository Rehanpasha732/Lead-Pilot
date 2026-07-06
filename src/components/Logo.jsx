import { Send } from "lucide-react";

export function Logo({ size = "md", light = false }) {
  const box = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const icon = size === "sm" ? 14 : 16;
  const text = size === "sm" ? "text-base" : "text-lg";
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <span
        className={`inline-flex items-center justify-center rounded-lg bg-blue-600 text-white ${box}`}
      >
        <Send size={icon} strokeWidth={2.25} className="-translate-x-px translate-y-px" />
      </span>
      <span
        className={`font-semibold tracking-tight ${text} ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        LeadPilot
      </span>
    </span>
  );
}
