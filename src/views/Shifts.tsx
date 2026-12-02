import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { CITIES } from "../constants/cities";
import type { Shift } from "../types/shift";
import {
  cancelOpenShiftRequest,
  claimReleasedShift,
  hasOverlappingShift,
  requestOpenShift,
} from "../utils/shiftWorkflow";

interface ShiftsProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  currentEmployeeId: string;
}

const Shifts = ({ shifts, setShifts, currentEmployeeId }: ShiftsProps) => {
  const [selectedCity, setSelectedCity] = useState<string>("ALL");
  const [feedback, setFeedback] = useState<{
    type: "error" | "info";
    message: string;
  } | null>(null);

  const visibleShifts = useMemo(() => {
    return shifts
      .filter((shift) => {
        if (shift.status === "cancelled") return false;

        const isOpenShift = shift.status === "open" && !shift.assignedTo;
        const isReleasableShift =
          shift.releaseStatus === "pending_release" &&
          Boolean(shift.releaseRequestedBy);

        if (!isOpenShift && !isReleasableShift) return false;
        if (selectedCity === "ALL") return true;
        return (shift.city ?? "").toLowerCase() === selectedCity.toLowerCase();
      })
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
      );
  }, [shifts, selectedCity]);

  const handleRequestOpenShift = (shift: Shift) => {
    setFeedback(null);

    if (shift.claimRequests?.includes(currentEmployeeId)) {
      return;
    }

    if (hasOverlappingShift(shifts, shift, currentEmployeeId)) {
      setFeedback({
        type: "error",
        message:
          "Sinulla on jo päällekkäinen vuoro tai pyyntö samalle ajankohdalle. Vuoroa ei voitu pyytää.",
      });
      return;
    }

    setShifts((prev) =>
      prev.map((item) =>
        item.id === shift.id ? requestOpenShift(item, currentEmployeeId) : item
      )
    );

    setFeedback({
      type: "info",
      message:
        "Vuoropyyntö lähetetty. Odottaa esihenkilön hyväksyntää.",
    });
  };

  const handleCancelOpenRequest = (shiftId: number) => {
    setFeedback(null);
    setShifts((prev) =>
      prev.map((item) =>
        item.id === shiftId
          ? cancelOpenShiftRequest(item, currentEmployeeId)
          : item
      )
    );
  };

  const handleClaimReleasableShift = (shift: Shift) => {
    setFeedback(null);

    if (shift.releaseRequestedBy === currentEmployeeId) {
      setFeedback({
        type: "error",
        message: "Et voi ottaa vuoroa, jonka vapautusta olet itse pyytänyt.",
      });
      return;
    }

    if (hasOverlappingShift(shifts, shift, currentEmployeeId)) {
      setFeedback({
        type: "error",
        message:
          "Vuoro on päällekkäinen olemassa olevan vuorosi kanssa. Otopyyntöä ei voitu tehdä.",
      });
      return;
    }

    setShifts((prev) =>
      prev.map((item) =>
        item.id === shift.id ? claimReleasedShift(item, currentEmployeeId) : item
      )
    );

    setFeedback({
      type: "info",
      message:
        "Otopyyntö lähetetty. Vuoro siirtyy uudelle työntekijälle, kun esihenkilö hyväksyy vapautuksen ja oton.",
    });
  };

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-6">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Avoimet vuorot
          </h1>
          <p className="text-sm text-slate-600">
            Pyydä avointa vuoroa (esihenkilö vahvistaa) tai pyydä vapautusjonossa olevaa vuoroa.
          </p>
        </div>

        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          aria-label="Suodata kaupungin mukaan"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
        >
          <option value="ALL">Kaikki kaupungit</option>
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-sky-200 bg-sky-50 text-sky-900"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {visibleShifts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          Valituilla ehdoilla ei löytynyt vuoroja.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleShifts.map((shift) => {
            const isReleasable = shift.releaseStatus === "pending_release";
            const isRequestedByMe = shift.releaseRequestedBy === currentEmployeeId;
            const overlaps = hasOverlappingShift(shifts, shift, currentEmployeeId);
            const requestCount = shift.claimRequests?.length ?? 0;
            const alreadyRequestedOpen =
              shift.claimRequests?.includes(currentEmployeeId) ?? false;

            return (
              <div
                key={shift.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">
                      {shift.title}
                    </h2>
                    {isReleasable ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                        Vapautusjonossa (odottaa esihenkilöä)
                      </span>
                    ) : (
                      <>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                          Avoin
                        </span>
                        {requestCount > 0 && (
                          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                            {requestCount} {requestCount === 1 ? "pyyntö" : "pyyntöä"}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-600">
                    {shift.date} · {shift.startTime}–{shift.endTime}
                  </p>
                  <p className="text-xs text-slate-500">
                    {shift.customer} — {shift.address}, {shift.zipcode}{" "}
                    {shift.city}
                  </p>
                  {overlaps && !isRequestedByMe && !alreadyRequestedOpen && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      Päällekkäinen oman vuorosi kanssa
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {isReleasable ? (
                    isRequestedByMe ? (
                      <span className="text-xs font-medium text-slate-500">
                        Oma vapautuspyyntösi
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleClaimReleasableShift(shift)}
                        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Ota vapautettava vuoro
                      </button>
                    )
                  ) : alreadyRequestedOpen ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-sky-800">
                        Pyydetty
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCancelOpenRequest(shift.id)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-red-600 hover:text-white cursor-pointer"
                      >
                        Peru pyyntö
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestOpenShift(shift)}
                      className="rounded-lg bg-(--accent-color) px-4 py-2 text-xs font-semibold text-white hover:bg-(--focus-color) cursor-pointer"
                    >
                      Pyydä vuoroa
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

export default Shifts;