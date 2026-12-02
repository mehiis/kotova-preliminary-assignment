import type { Dispatch, SetStateAction } from "react";
import type { Shift } from "../types/shift";
import {
  cancelShiftReleaseRequest,
  requestShiftRelease,
} from "../utils/shiftWorkflow";

interface MyPageProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  currentEmployeeId: string;
  currentEmployeeName: string;
}

const MyPage = ({
  shifts,
  setShifts,
  currentEmployeeId,
  currentEmployeeName,
}: MyPageProps) => {
  const myShifts = shifts
    .filter(
      (shift) =>
        shift.status !== "cancelled" &&
        (shift.assignedTo === currentEmployeeId ||
          shift.pendingClaimBy === currentEmployeeId)
    )
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
    );

  const handleRequestRelease = (shiftId: number) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId
          ? requestShiftRelease(shift, currentEmployeeId)
          : shift
      )
    );
  };

  const handleCancelRelease = (shiftId: number) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId
          ? cancelShiftReleaseRequest(shift, currentEmployeeId)
          : shift
      )
    );
  };

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Omat vuorot</h1>
        <p className="text-sm text-slate-900">
            Tällä sivulla näet tulevat työvuorosi sekä pystyt vapauttamaan sinulle osoittettuja työvuoroja.
        </p>
        <p className="text-sm text-slate-600 mt-5">
          Omat tiedot:<br/> <strong>{currentEmployeeName}</strong>
        </p>
      </div>

      {myShifts.length === 0 ? (
        <div className=" border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          Sinulla ei ole tällä hetkellä varattuja tai odottavia vuoroja.
        </div>
      ) : (
        <div className="space-y-3">
          {myShifts.map((shift) => {
            const isAssignedToMe = shift.assignedTo === currentEmployeeId;
            const isPendingClaimByMe =
              shift.pendingClaimBy === currentEmployeeId &&
              shift.releaseStatus === "pending_claim_approval";

            return (
              <div
                key={shift.id}
                className="flex flex-col justify-between gap-4 border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center lg:h-35"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">
                      {shift.title}
                    </h2>

                    {isAssignedToMe && shift.releaseStatus === "pending_release" && (
                      <div>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          Vuoro vapautettu - odottaa esihenkiön hyväksyntää
                        </span>
                      </div>
                    )}

                    {isAssignedToMe &&
                      shift.releaseStatus === "pending_claim_approval" && (
                        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                          Vuorosi on varattu - odottaa esihenkilön vahvistusta
                        </span>
                      )}

                    {isPendingClaimByMe && (
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                        Vuoro vapautettu muille varattavaksi
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-600">
                    {shift.date} · {shift.startTime}–{shift.endTime}
                  </p>
                  <p className="text-xs text-slate-500">
                    {shift.customer} — {shift.address}, {shift.zipcode}{" "}
                    {shift.city}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {isAssignedToMe && shift.releaseStatus === "none" && (
                    <button
                      type="button"
                      onClick={() => handleRequestRelease(shift.id)}
                      className="border border-red-400 bg-red-200 px-3.5 py-2 text-xs font-semibold text-red-900 hover:bg-red-300 cursor-pointer"
                    >
                      Pyydä vapautusta
                    </button>
                  )}

                  {isAssignedToMe &&
                    (shift.releaseStatus === "pending_release" ||
                      shift.releaseStatus === "pending_claim_approval") && (
                      <button
                        type="button"
                        onClick={() => handleCancelRelease(shift.id)}
                        className="border border-red-400 bg-red-200 px-3.5 py-2 text-xs font-semibold text-red-900 hover:bg-red-300 cursor-pointer"
                      >
                        Peru vapautuspyyntö
                      </button>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default MyPage;