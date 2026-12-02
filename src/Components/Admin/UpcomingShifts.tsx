import { useMemo, type ReactNode } from "react";
import type { Shift } from "../../types/shift";

interface UpcomingShiftsProps {
  shifts: Shift[];
  nowMs: number;
  renderShiftCard?: (shift: Shift, isUrgent?: boolean) => ReactNode;
}

const getShiftEndDate = (shift: Shift): Date => {
  return new Date(`${shift.date}T${shift.endTime}:00`);
};

const UpcomingShifts = ({
  shifts,
  nowMs,
  renderShiftCard,
}: UpcomingShiftsProps) => {
  const confirmedUpcomingShifts = useMemo(() => {
    const sortByStart = (a: Shift, b: Shift) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);

    return shifts
      .filter((shift) => {
        if (shift.status === "cancelled") return false;
        const endMs = getShiftEndDate(shift).getTime();
        return shift.status === "booked" && Boolean(shift.assignedTo) && endMs >= nowMs;
      })
      .sort(sortByStart);
  }, [shifts, nowMs]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Vahvistetut tulevat vuorot ({confirmedUpcomingShifts.length})
        </h2>
        <p className="text-xs text-slate-600">
          Tulevat vuorot, joille on kiinnitetty tekijä.
        </p>
      </div>

      {confirmedUpcomingShifts.length === 0 ? (
        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
          Ei vahvistettuja tulevia vuoroja.
        </p>
      ) : (
        <div className="space-y-3">
          {confirmedUpcomingShifts.map((shift) => {
            if (renderShiftCard) {
              return renderShiftCard(shift);
            }

            return (
              <div
                key={shift.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="font-semibold text-slate-900">{shift.title}</div>
                <p className="mt-1 text-sm text-slate-600">
                  {shift.date} · {shift.startTime}–{shift.endTime} · {shift.city}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UpcomingShifts;