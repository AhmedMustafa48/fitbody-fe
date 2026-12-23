import { cn } from "@lib/utils";

const FeeStatusBadge = ({ status, isAdvance }) => {
  const map = {
    paid: "bg-green-100 text-green-700",
    partial: "bg-blue-100 text-blue-700",
    overdue: "bg-red-100 text-red-700",
    never_paid: "bg-muted text-muted-foreground",
    free: "bg-indigo-100 text-indigo-700",
  };
  const labels = {
    paid: "Paid",
    partial: "Partially Paid",
    overdue: "Overdue",
    never_paid: "Never Paid",
    free: "Free (Staff)",
  };
  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      <span
        className={cn(
          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
          map[status] ?? "bg-muted text-muted-foreground"
        )}
      >
        {labels[status] ?? status}
      </span>
      {isAdvance && (
        <span className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold bg-purple-100 text-purple-700">
          Advance
        </span>
      )}
    </div>
  );
};

export default FeeStatusBadge;
