import { useMemo, type Dispatch, type SetStateAction } from "react";
import type { Shift } from "../../types/shift";
import type { User } from "../../types/user";
import {
  approveOpenShiftClaim,
  approveReleaseRequest,
  rejectAllOpenShiftClaims,
  rejectReleaseRequest,
} from "../../utils/shiftWorkflow";

interface PendingRequestsSectionProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  users: User[];
}

const PendingRequestsSection = ({
  shifts,
  setShifts,
  users,
}: PendingRequestsSectionProps) => {
  const userNameById = useMemo(() => {
    const map = new Map<string, string>();
    users.forEach((u) => map.set(u.id, u.name));
    return map;
  }, [users]);

  const releaseOrClaimShifts = useMemo(() => {
    return shifts
      .filter(
        (shift) =>
          shift.status !== "cancelled" &&
          (shift.releaseStatus === "pending_release" ||
            shift.releaseStatus === "pending_claim_approval")
      )
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
      );
  }, [shifts]);

  const openShiftRequests = useMemo(() => {
    return shifts
      .filter(
        (shift) =>
          shift.status === "open" &&
          !shift.assignedTo &&
          (shift.claimRequests?.length ?? 0) > 0
      )
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
      );
  }, [shifts]);

  const handleApproveRelease = (shiftId: number) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId ? approveReleaseRequest(shift) : shift
      )
    );
  };

  const handleRejectRelease = (shiftId: number) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId ? rejectReleaseRequest(shift) : shift
      )
    );
  };

  const handleApproveOpenClaim = (shiftId: number, employeeId: string) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId
          ? approveOpenShiftClaim(shift, employeeId)
          : shift
      )
    );
  };

  const handleRejectAllOpenClaims = (shiftId: number) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId ? rejectAllOpenShiftClaims(shift) : shift
      )
    );
  };

  const totalCount = releaseOrClaimShifts.length + openShiftRequests.length;

  return (
    <div className="mb-8 border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Odottavat pyynnöt ({totalCount})
        </h2>
        <p className="text-xs text-slate-600">
          Hyväksy avoimen vuoron pyytäjä sekä käsittele vapautus- ja otopyynnöt.
        </p>
      </div>

      {totalCount === 0 ? (
        <p className="bg-slate-50 p-4 text-sm text-slate-600">
          Ei odottavia pyyntöjä.
        </p>
      ) : (
        <div className="space-y-4">
          {openShiftRequests.map((shift) => {
            const requesters = shift.claimRequests ?? [];

            return (
              <div
                key={`open-req-${shift.id}`}
                className=" border border-sky-200 bg-sky-50/40 p-4 h-35"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {shift.title}
                      </span>
                      <span className="bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-900">
                        Hakijoita ({requesters.length} kpl)
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {shift.date} · {shift.startTime}–{shift.endTime} ·{" "}
                      {shift.city}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRejectAllOpenClaims(shift.id)}
                    className="text-red-900 self-start border border-red-300 bg-red-200 px-3 py-1.5 text-xs font-semibold hover:bg-red-400 cursor-pointer sm:self-auto"
                  >
                    Hylkää kaikki
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-sky-100 pt-3">
                <p className="mt-1 text-sm">Valitse työntekijä:</p>
                  {requesters.map((empId) => {
                    const name = userNameById.get(empId) ?? empId;
                    return (
                      <button
                        key={empId}
                        type="button"
                        onClick={() => handleApproveOpenClaim(shift.id, empId)}
                        className="text-white self-start border border-blue-950 bg-(--accent-color) px-3 py-1.5 text-xs font-semibold hover:bg-(--focus-color) cursor-pointer sm:self-auto"
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {releaseOrClaimShifts.map((shift) => {
            const isClaimApproval =
              shift.releaseStatus === "pending_claim_approval";
            const requesterName = shift.releaseRequestedBy
              ? userNameById.get(shift.releaseRequestedBy) ??
                shift.releaseRequestedBy
              : "Tuntematon";
            const claimerName = shift.pendingClaimBy
              ? userNameById.get(shift.pendingClaimBy) ?? shift.pendingClaimBy
              : null;

            return (
              <div
                key={`rel-${shift.id}`}
                className="flex flex-col justify-between gap-4 border border-slate-200 p-4 sm:flex-row sm:items-center h-35"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {shift.title}
                    </span>
                    {isClaimApproval ? (
                      <span className=" bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                        Odottaa vuoronvaihdon hyväksyntää
                      </span>
                    ) : (
                      <span className=" bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                        Vapautuspyyntö
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm text-slate-600">
                    {shift.date} · {shift.startTime}–{shift.endTime} ·{" "}
                    {shift.city}
                  </p>
                  <p className="text-xs text-slate-600 mt-3">
                    Vapautusta pyysi: <strong>{requesterName}</strong>
                    {claimerName && (
                      <>
                        {" "}
                        · <br/>Vuoron tekee: <strong>{claimerName}</strong>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleApproveRelease(shift.id)}
                    className="text-white self-start border border-emerald-300 bg-emerald-500 px-3 py-1.5 text-xs font-semibold hover:bg-emerald-600 cursor-pointer sm:self-auto"
                  >
                    {isClaimApproval
                      ? "Hyväksy otto ja vapautus"
                      : "Hyväksy vapautus"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRejectRelease(shift.id)}
                    className="text-red-900 self-start border border-red-300 bg-red-200 px-3 py-1.5 text-xs font-semibold hover:bg-red-400 cursor-pointer sm:self-auto"
                  >
                    Hylkää
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PendingRequestsSection;