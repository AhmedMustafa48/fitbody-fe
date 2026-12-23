import { CheckCircle2, Users } from "lucide-react";
import { capitalizeName, getDaysLeft } from "@lib/utils";
import ExpiryAlert from "@modules/fees/components/expiry-alert/expiry-alert";
import FeeStatusBadge from "@modules/fees/components/fee-status-badge/fee-status-badge";

const FeeCells = ({ member, feeStatuses }) => {
  if (feeStatuses.isLoading) {
    return (
      <td colSpan={2} className="px-5 py-4">
        <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
      </td>
    );
  }
  if (!feeStatuses.data) {
    return (
      <td colSpan={2} className="px-5 py-4 text-xs text-muted-foreground">
        Unavailable
      </td>
    );
  }
  const { status, expiry } = feeStatuses.data.get(member._id) ?? {
    status: member.feeStatus,
    expiry: member.feeExpiry,
  };
  const isCurrent = status === "paid" || status === "partial";
  return (
    <>
      <td className="px-5 py-4">
        <FeeStatusBadge status={status} />
      </td>
      <td className="px-5 py-4 whitespace-nowrap">
        <ExpiryAlert
          daysLeft={isCurrent ? getDaysLeft(expiry) : null}
          fallback={<span className="text-muted-foreground">—</span>}
        />
      </td>
    </>
  );
};

const AttendanceTable = ({ members, presentIds, feeStatuses, onMark, pendingId }) => {
  if (!members.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
          <Users className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-semibold text-foreground">No members found</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-card shadow-sm border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5 font-medium">Member</th>
              <th className="px-5 py-3.5 font-medium">Fee Status</th>
              <th className="px-5 py-3.5 font-medium">Expiry Alert</th>
              <th className="px-5 py-3.5 font-medium text-right">Attendance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members.map((member) => {
              const isSaving = pendingId === member._id;
              return (
                <tr key={member._id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground">
                        {member.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">
                          {capitalizeName(member.fullName)}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {member.memberId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <FeeCells member={member} feeStatuses={feeStatuses} />
                  <td className="px-5 py-4 text-right">
                    {presentIds.has(member._id) ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Present
                      </span>
                    ) : (
                      <button
                        onClick={() => onMark(member._id, "present")}
                        disabled={isSaving}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-green-700 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isSaving ? "Saving..." : "Mark Present"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceTable;
