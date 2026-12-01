import type { Shift } from "../types/shift";

interface ShiftCardProps {
  shift: Shift;
  currentEmployeeId: string;
  onTakeShift: (shiftId: number, employeeId: string) => void;
  disabled?: boolean;
}

export function ShiftCard({
  shift,
  currentEmployeeId,
  onTakeShift,
  disabled = false,
}: ShiftCardProps) {
  const isAvailable = shift.status === "open" && !shift.assignedTo;
  const isAssignedToMe = Boolean(shift.assignedTo && shift.assignedTo === currentEmployeeId);

  return (
    <article
      className={`my-5 rounded-xl border p-5 transition-colors ${
        isAvailable
          ? "border-(--accent-color) bg-white shadow-sm"
          : "border-slate-200 bg-slate-50/80"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{shift.title}</h3>
          <p className="mt-0.5 text-sm text-slate-600">{shift.customer}</p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-700 sm:grid-cols-3">
        <div>
          <dt className="text-xs font-medium text-slate-500">Päivä ja kellonaika</dt>
          <dd className="font-medium text-slate-900">
            {shift.date} · ({shift.startTime}–{shift.endTime})
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Osoite</dt>
          <dd className="text-slate-800">{shift.address}, {shift.zipcode}, {shift.city}</dd>
        </div>

        <div className="justify-end text-right">
        {isAvailable ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onTakeShift(shift.id, currentEmployeeId)}
            className="rounded-lg bg-(--accent-color) px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-(--focus-color) focus:outline-none focus:ring-2 focus:bg-(--accent-color) focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >   
            Ota vuoro
          </button>
        ) : (
          <span className="text-xs text-slate-500">
            {isAssignedToMe
              ? `Merkitty työntekijälle (${shift.assignedTo})`
              : `Ei vapaana${shift.assignedTo ? ` · ${shift.assignedTo}` : ""}`}
          </span>
        )}

        </div>
      </dl>
    </article>
  );
}