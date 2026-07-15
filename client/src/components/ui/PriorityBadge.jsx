import { ChevronsUp, ChevronUp, Equal, ChevronDown } from "lucide-react";

const CONFIG = {
  urgent: { icon: ChevronsUp, className: "text-red-600 bg-red-50 dark:bg-red-950/40 dark:text-red-400" },
  high: { icon: ChevronUp, className: "text-orange-600 bg-orange-50 dark:bg-orange-950/40 dark:text-orange-400" },
  medium: { icon: Equal, className: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400" },
  low: { icon: ChevronDown, className: "text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400" },
};

export default function PriorityBadge({ priority = "medium" }) {
  const { icon: Icon, className } = CONFIG[priority] || CONFIG.medium;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium capitalize ${className}`}
    >
      <Icon className="h-3 w-3" />
      {priority}
    </span>
  );
}
