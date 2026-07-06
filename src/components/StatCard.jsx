import { Card } from "./ui.jsx";

// highlight="amber" draws attention (used for "Needs approval"),
// highlight="blue" marks the key value metric (meetings booked).
export function StatCard({ icon: Icon, label, value, sub, highlight }) {
  const styles = {
    amber: {
      card: "border-amber-200 bg-amber-50/60",
      icon: "bg-amber-100 text-amber-700",
      value: "text-amber-800",
    },
    blue: {
      card: "border-blue-200 bg-blue-50/60",
      icon: "bg-blue-100 text-blue-700",
      value: "text-blue-800",
    },
    none: {
      card: "",
      icon: "bg-slate-100 text-slate-600",
      value: "text-slate-900",
    },
  }[highlight ?? "none"];

  return (
    <Card className={`p-5 ${styles.card}`}>
      <div className="flex items-start justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        {Icon && (
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${styles.icon}`}
          >
            <Icon size={16} />
          </span>
        )}
      </div>
      <p className={`mt-2 text-3xl font-semibold tracking-tight ${styles.value}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </Card>
  );
}
