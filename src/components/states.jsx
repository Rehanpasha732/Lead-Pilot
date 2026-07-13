import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "./ui.jsx";

export function PageLoader({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
      <Loader2 size={22} className="animate-spin" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <AlertCircle size={22} className="text-red-500" />
      <p className="max-w-sm text-sm text-slate-600">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ children }) {
  return (
    <p className="px-5 py-12 text-center text-sm text-slate-500">{children}</p>
  );
}

// Inline (non-page) variants for panels and forms.
export function InlineError({ children }) {
  if (!children) return null;
  return (
    <p className="flex items-center gap-1.5 text-sm text-red-600">
      <AlertCircle size={14} className="shrink-0" /> {children}
    </p>
  );
}

export function Spinner({ size = 15 }) {
  return <Loader2 size={size} className="animate-spin" />;
}
