import {
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import AdminShiftCard from "../Components/Admin/AdminShiftCard";
import CreateShift from "../Components/Admin/CreateShift";
import FreeShifts from "../Components/Admin/FreeShifts";
import PendingRequestsSection from "../Components/Admin/PendingRequestSection";
import UpcomingShifts from "../Components/Admin/UpcomingShifts";
import type { Shift } from "../types/shift";
import type { User } from "../types/user";

interface AdminProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  users: User[];
  onResetShifts?: () => void;
}

type AdminTab = "requests" | "open" | "confirmed";

const TABS: { id: AdminTab; label: string }[] = [
  { id: "requests", label: "Pyynnöt" },
  { id: "open", label: "Vapaat vuorot" },
  { id: "confirmed", label: "Vahvistetut tulevat" },
];

const Admin = ({ shifts, setShifts, users, onResetShifts }: AdminProps) => {
  const [expandedShiftIds, setExpandedShiftIds] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<AdminTab>("requests");
  const [nowMs] = useState(() => Date.now());

  const userById = useMemo(
    () => new Map(users.map((u) => [u.id, u])),
    [users]
  );

  const counts = useMemo(() => {
    let requests = 0;
    let open = 0;
    let confirmed = 0;

    shifts.forEach((shift) => {
      if (shift.status === "cancelled") return;

      const hasPendingRequest =
        shift.releaseStatus === "pending_release" ||
        shift.releaseStatus === "pending_claim_approval" ||
        (shift.status === "open" &&
          !shift.assignedTo &&
          (shift.claimRequests?.length ?? 0) > 0);

      if (hasPendingRequest) requests += 1;

      if (shift.status === "open" && !shift.assignedTo) {
        open += 1;
        return;
      }

      const endMs = new Date(`${shift.date}T${shift.endTime}:00`).getTime();
      if (shift.status === "booked" && shift.assignedTo && endMs >= nowMs) {
        confirmed += 1;
      }
    });

    return { requests, open, confirmed };
  }, [shifts, nowMs]);

  const toggleExpanded = (shiftId: number) => {
    setExpandedShiftIds((prev) =>
      prev.includes(shiftId)
        ? prev.filter((id) => id !== shiftId)
        : [...prev, shiftId]
    );
  };

  const handleCancelShift = (shiftId: number) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId
          ? {
              ...shift,
              status: "cancelled",
              releaseRequestedBy: undefined,
              pendingClaimBy: undefined,
              releaseStatus: "none",
            }
          : shift
      )
    );
  };

  const renderShiftCard = (shift: Shift, isUrgent = false) => (
    <AdminShiftCard
      key={shift.id}
      shift={shift}
      userById={userById}
      isExpanded={expandedShiftIds.includes(shift.id)}
      isUrgent={isUrgent}
      onToggleExpand={toggleExpanded}
      onCancelShift={handleCancelShift}
    />
  );

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vuorohallinta</h1>
          <p className="text-sm text-slate-600">
            Käsittele työntekijöiden vuorojen vapautuksia ja vuoronvaihtoja, luo uusia vuoroja ja seuraa aktiivisia työvuoroja.
          </p>
        </div>

        {onResetShifts && (
          <button
            type="button"
            onClick={onResetShifts}
            className="self-start bg-red-200 px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-300 cursor-pointer sm:self-auto"
          >
            Nollaa demo
          </button>
        )}
      </div>

      <CreateShift shifts={shifts} setShifts={setShifts} />

      <div
        role="tablist"
        aria-label="Vuorohallinnan osiot"
        className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-(--focus-color) text-white"
                  : "border-slate-300 bg-(--accent-color) text-white hover:bg-(--focus-color)"
              }`}
            >
              {tab.label} ({counts[tab.id]})
            </button>
          );
        })}
      </div>

      {activeTab === "requests" && (
        <PendingRequestsSection
          shifts={shifts}
          setShifts={setShifts}
          users={users}
        />
      )}

      {activeTab === "open" && (
        <FreeShifts
          shifts={shifts}
          nowMs={nowMs}
          renderShiftCard={renderShiftCard}
        />
      )}

      {activeTab === "confirmed" && (
        <UpcomingShifts
          shifts={shifts}
          nowMs={nowMs}
          renderShiftCard={renderShiftCard}
        />
      )}
    </section>
  );
};

export default Admin;