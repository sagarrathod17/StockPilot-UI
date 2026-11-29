import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusColors: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Approved: "bg-blue-50 text-blue-700 border-blue-200",
  Confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  FullyReceived: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PartiallyReceived: "bg-amber-50 text-amber-700 border-amber-200",
  Dispatched: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Submitted: "bg-sky-50 text-sky-700 border-sky-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Draft: "bg-slate-100 text-slate-700 border-slate-200",
  Inactive: "bg-slate-100 text-slate-600 border-slate-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
  LowStock: "bg-amber-50 text-amber-700 border-amber-200",
  OutOfStock: "bg-rose-50 text-rose-700 border-rose-200",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = statusColors[status] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        style,
        className
      )}
    >
      {status}
    </span>
  );
}
