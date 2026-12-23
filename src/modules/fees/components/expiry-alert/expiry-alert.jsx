import { AlertTriangle } from "lucide-react";
import { cn } from "@lib/utils";

const ExpiryAlert = ({ daysLeft, fallback = null }) => {
  if (daysLeft === null || daysLeft > 5) return fallback;

  if (daysLeft < 0) return null;

  const cfg =
    daysLeft <= 2
      ? { cls: "bg-red-100 text-red-700", label: daysLeft === 0 ? "Today" : `${daysLeft}d left` }
      : daysLeft <= 4
      ? { cls: "bg-orange-100 text-orange-700", label: `${daysLeft}d left` }
      : { cls: "bg-amber-100 text-amber-700", label: `${daysLeft}d left` };

  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold", cfg.cls)}>
      <AlertTriangle className="h-3 w-3" />
      {cfg.label}
    </span>
  );
};

export default ExpiryAlert;
