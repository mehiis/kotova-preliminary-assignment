import {
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { Shift } from "../../types/shift";
import type { User } from "../../types/user";

interface FreeShiftProps {
  shifts: Shift[];
  nowMs: number;
  setShifts?: Dispatch<SetStateAction<Shift[]>>;
  users?: User[];
  renderShiftCard?: (shift: Shift, isUrgent?: boolean) => React.ReactNode;
}

const getShiftStartDate = (shift: Shift): Date => {
  return new Date(`${shift.date}T${shift.startTime}:00`);
};

const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

const FreeShifts = ({ shifts, nowMs, renderShiftCard }: FreeShiftProps) => {
  const [onlyUrgent48h, setOnlyUrgent48h] = useState(false);

  const { urgentUnassignedShifts, openShifts } = useMemo(() => {
    const sortByStart = (a: Shift, b: Shift) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);

    const urgent: Shift[] = [];
    const open: Shift[] = [];

    shifts.forEach((shift) => {
      if (shift.status === "cancelled") return;

      const isUnassigned = shift.status === "open" && !shift.assignedTo;
      if (!isUnassigned) return;

      const startMs = getShiftStartDate(shift).getTime();
      const diffMs = startMs - nowMs;
      const startsWithin48h = diffMs >= 0 && diffMs <= FORTY_EIGHT_HOURS_MS;

      if (startsWithin48h) {
        urgent.push(shift);
      }
      open.push(shift);
    });

    return {
      urgentUnassignedShifts: urgent.sort(sortByStart),
      openShifts: open.sort(sortByStart),
    };
  }, [shifts, nowMs]);

  const displayedOpenShifts = onlyUrgent48h
    ? urgentUnassignedShifts
    : openShifts;

  return (
    <div className="mb-8 border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Vapaat vuorot ({displayedOpenShifts.length})
          </h2>
          <p className="text-xs text-slate-600">
            Vapaat työvuorot, joille ei ole vielä vahvistettu työntekijää.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyUrgent48h}
            onChange={(e) => setOnlyUrgent48h(e.target.checked)}
            className="h-4 w-4 border-rose-300 text-rose-600 focus:ring-rose-500"
          />
          <span>
            Suodata alle 48 h sisällä alkavat vuorot ilman työntekijää (
            {urgentUnassignedShifts.length})
          </span>
        </label>
      </div>

      {displayedOpenShifts.length === 0 ? (
        <p className="bg-slate-50 p-4 text-sm text-slate-600">
          {onlyUrgent48h
            ? "Ei alle 48 tunnin sisällä alkavia vuoroja ilman tekijää."
            : "Ei vapaita vuoroja."}
        </p>
      ) : (
        <div className="space-y-3">
          {displayedOpenShifts.map((shift) => {
            const isUrgent = urgentUnassignedShifts.some(
              (u) => u.id === shift.id
            );

            if (renderShiftCard) {
              return renderShiftCard(shift, isUrgent);
            }

            return (
              <div
                key={shift.id}
                className={`border p-4 ${
                  isUrgent
                    ? "border-rose-300 bg-rose-50/40"
                    : "border-slate-200"
                }`}
              >
                <div className="font-semibold text-slate-900">
                  {shift.title}
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {shift.date} · {shift.startTime}–{shift.endTime} ·{" "}
                  {shift.city}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FreeShifts;