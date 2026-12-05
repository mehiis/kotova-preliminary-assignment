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
          "Vuoro on päällekkäinen olemassa olevan vuorosi kanssa. Vuoronvaihtoa ei voitu tehdä.",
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
        "Vuoronvaihto suoritettu. Vuoro siirtyy, kun esihenkilö hyväksyy vaihdon.",
    });
  };

  return (
    <section>
      <div className="bg-(--accent-color) py-8 w-full">
        <div className="mx-auto lg:w-4xl xl:w-max-4xl xl:flex justify-between sm:items-center px-5 xl:px-0">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Vapaat työvuorot
          </h1>
          <p className="text-sm text-white">
            Varaa vapaana olevia työvuoroja, vuorojen varaukset hyväksytään esihenkilön johdosta.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <p className="text-sm text-white lg:mt-0 mt-5">Valitse kaupunki:</p>
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          aria-label="Suodata kaupungin mukaan"
          className="rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 lg:my-5 xl:my-0"
        >
          <option value="ALL">Kaikki kaupungit</option>
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        </div>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`mx-4 lg:mx-auto lg:w-4xl xl:w-max-4xl xl:flex justify-between sm:items-center px-4 mt-4 border py-3 text-sm ${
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
        <div className="space-y-3 mx-auto lg:w-4xl xl:w-max-4xl px-4 mb-4 py-3 my-2">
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
                className="flex flex-col lg:h-30 h-50 justify-between gap-6 border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center hover:bg-slate-50"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">
                      {shift.title}
                    </h2>
                    {isReleasable ? (
                      <span className="bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                        Vuoronvaihto
                      </span>
                    ) : (
                      <>
                        <span className="bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                          Avoin
                        </span>

                        {requestCount > 0 && (
                          <span className="bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                            {requestCount} {requestCount === 1 ? "pyyntö" : "pyyntöä"}
                          </span>
                        )}
                   {overlaps && !isRequestedByMe && !alreadyRequestedOpen && (
                    <p className="bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                      Päällekkäinen oman vuorosi kanssa
                    </p>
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
                        className=" bg-(--accent-color) px-4 py-2 text-xs font-semibold text-white hover:bg-(--focus-color) cursor-pointer"
                      >
                        Varaa vuoronvaihto
                      </button>
                    )
                  ) : alreadyRequestedOpen ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-sky-800">
                        Odottaa esihenkilön vahvistusta.
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCancelOpenRequest(shift.id)}
                        className="border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-red-600 hover:text-white cursor-pointer"
                      >
                        Peru pyyntö
                      </button>
                    </div>
                  ) : overlaps ? (
                    <br/>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestOpenShift(shift)}
                      className="bg-(--accent-color) px-4 py-2 text-xs font-semibold text-white hover:bg-(--focus-color) cursor-pointer"
                    >
                      Varaa vuoro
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