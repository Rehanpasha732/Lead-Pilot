import { Check } from "lucide-react";

export function Stepper({ steps, current }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <div key={step} className="flex flex-1 items-center gap-2">
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  done
                    ? "bg-blue-600 text-white"
                    : active
                    ? "border-2 border-blue-600 text-blue-600"
                    : "border border-slate-300 text-slate-400"
                }`}
              >
                {done ? <Check size={14} /> : i + 1}
              </span>
              <span
                className={`hidden text-sm sm:block ${
                  active ? "font-medium text-slate-900" : "text-slate-500"
                }`}
              >
                {step}
              </span>
              {i < steps.length - 1 && (
                <span
                  className={`h-px flex-1 ${done ? "bg-blue-600" : "bg-slate-200"}`}
                />
              )}
            </div>
          );
        })}
      </div>
      {/* Progress bar */}
      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${((current + 1) / steps.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
