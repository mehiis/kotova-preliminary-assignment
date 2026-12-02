import type { Shift } from "../../types/shift";
import type { User } from "../../types/user";

interface AdminShiftCardProps {
  shift: Shift;
  userById: Map<string, User>;
  isExpanded: boolean;
  isUrgent?: boolean;
  onToggleExpand: (shiftId: number) => void;
  onCancelShift: (shiftId: number) => void;
}

const getUserPhone = (user: User): string | undefined =>
  (user as User & { pnumber?: string }).pnumber;

const AdminShiftCard = ({
  shift,
  userById,
  isExpanded,
  isUrgent = false,
  onToggleExpand,
  onCancelShift,
}: AdminShiftCardProps) => {
  const assignee = shift.assignedTo ? userById.get(shift.assignedTo) : undefined;
  const requester = shift.releaseRequestedBy
    ? userById.get(shift.releaseRequestedBy)
    : undefined;
  const claimer = shift.pendingClaimBy
    ? userById.get(shift.pendingClaimBy)
    : undefined;

  return (
    <div
      className={`rounded-lg border p-4 ${
        isUrgent ? "border-rose-300 bg-rose-50/40" : "border-slate-200"
      }`}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">{shift.title}</span>
            {isUrgent && (
              <span className=" bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                Alkaa alle 48 h · Ei tekijää
              </span>
            )}
            <span className=" bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {shift.status === "open" ? "Vapaa" : "Vahvistettu"}
            </span>
            {shift.releaseStatus !== "none" && (
              <span className=" bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                {shift.releaseStatus === "pending_release"
                  ? "Työntekijä on pyytänyt vuoronvapautusta"
                  : "Vuoronvaihto odottaa hyväksyntää"}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm text-slate-600">
            {shift.date} · {shift.startTime}–{shift.endTime} · {shift.city}
          </p>
          <p className="text-xs text-slate-500">
            Asiakas: {shift.customer} · Tekijä:{" "}
            {assignee?.name ?? shift.assignedTo ?? "Ei jaettu"}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onToggleExpand(shift.id)}
            aria-expanded={isExpanded}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {isExpanded ? "Piilota tiedot" : "Näytä tiedot"}
          </button>

          {shift.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => onCancelShift(shift.id)}
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Peruuta vuoro
            </button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-xs text-slate-700 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3.5">
            <h3 className="mb-2 font-semibold text-slate-900">
              Kohteen ja vuoron tiedot
            </h3>
            <p>
              <strong>Asiakas:</strong> {shift.customer}
            </p>
            <p className="mt-1">
              <strong>Osoite:</strong> {shift.address}, {shift.zipcode}{" "}
              {shift.city}
            </p>
            <p className="mt-1">
              <strong>Ajankohta:</strong> {shift.date} klo {shift.startTime}–
              {shift.endTime}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3.5">
            <h3 className="mb-2 font-semibold text-slate-900">
              Tekijän tiedot
            </h3>
            {assignee ? (
              <>
                <p>
                  <strong>Nimi:</strong> {assignee.name}
                </p>
                <p className="mt-1">
                  <strong>Sähköposti:</strong> {assignee.email}
                </p>
                <p className="mt-1">
                  <strong>Puhelinnumero:</strong>{" "}
                  {getUserPhone(assignee) ?? "Ei puhelinnumeroa"}
                </p>
              </>
            ) : (
              <p className="text-slate-500">
                Vuorolla ei ole tällä hetkellä määrättyä tekijää.
              </p>
            )}

            {(requester || claimer) && (
              <div className="mt-3 border-t border-slate-200 pt-2.5 text-slate-600">
                {requester && (
                  <p>
                    Vapautusta pyysi: <strong>{requester.name}</strong> (
                    {requester.email})
                  </p>
                )}
                {claimer && (
                  <p className="mt-0.5">
                    Vuoron tekee: <strong>{claimer.name}</strong> (
                    {claimer.email})
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminShiftCard;