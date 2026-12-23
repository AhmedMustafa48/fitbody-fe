import { useState } from "react";
import { Calendar, Search } from "lucide-react";
import {
  useActiveMembers,
  useFeeStatuses,
  useTodayAttendance,
  useMarkAttendance,
} from "@modules/attendance/components/attendance/use-attendance";
import InputField from "@components/input-field/input-field";
import AttendanceTable from "./attendance-table";

const LIMIT = 20;

const todayLabel = () =>
  new Date().toLocaleDateString("en-PK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const Attendance = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const members = useActiveMembers();
  const feeStatuses = useFeeStatuses();
  const todayAtt = useTodayAttendance();
  const markAttendance = useMarkAttendance();

  const isLoading = members.isLoading || todayAtt.isLoading;
  const isError = members.isError || todayAtt.isError;

  const presentIds = new Set(
    (todayAtt.data?.records ?? [])
      .filter((r) => r.status === "present")
      .map((r) => r.member._id)
  );

  const allMembers = members.data?.members ?? [];
  const presentMembersCount = allMembers.filter((m) => presentIds.has(m._id)).length;

  const term = search.trim().toLowerCase();
  const filteredMembers = allMembers.filter(
    (m) =>
      m.fullName.toLowerCase().includes(term) ||
      m.memberId.toLowerCase().includes(term)
  );
  const totalPages = Math.ceil(filteredMembers.length / LIMIT);
  const visibleMembers = filteredMembers.slice((page - 1) * LIMIT, page * LIMIT);

  const handleMark = (memberId, status) => {
    markAttendance.mutate({ memberId, status });
  };

  const pendingId = markAttendance.isPending
    ? markAttendance.variables?.memberId
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Attendance Tracking
          </h1>
          <p className="text-sm text-muted-foreground">
            Daily attendance for gym members
          </p>
        </div>

        {/* Stats + date */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-lg bg-card border border-border px-3 py-2 text-sm shadow-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-foreground">{todayLabel()}</span>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-card border border-border px-4 py-2 shadow-sm text-sm">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              <span className="font-medium text-foreground">
                Present:{" "}
                <span className="text-green-600">{presentMembersCount}</span>
              </span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />
              <span className="font-medium text-foreground">
                Total:{" "}
                <span className="text-muted-foreground">{allMembers.length}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-5 py-10 text-center">
          <p className="text-sm font-medium text-destructive">
            Failed to load attendance data
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {members.error?.response?.data?.message ??
              todayAtt.error?.response?.data?.message ??
              "Please try again"}
          </p>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* Search */}
          <div className="rounded-xl bg-card p-4 shadow-sm border border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <InputField
                id="search"
                placeholder="Search by name or member ID..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                containerClassName="space-y-0"
                className="pl-10 h-10"
              />
            </div>
          </div>

          {markAttendance.isError && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {markAttendance.error?.response?.data?.message ??
                "Failed to mark attendance. Please try again."}
            </p>
          )}

          <AttendanceTable
            members={visibleMembers}
            presentIds={presentIds}
            feeStatuses={feeStatuses}
            onMark={handleMark}
            pendingId={pendingId}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {(page - 1) * LIMIT + 1}–
                {Math.min(page * LIMIT, filteredMembers.length)} of{" "}
                {filteredMembers.length}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => p - 1)}
                  disabled={page === 1}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= totalPages}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Attendance;
