import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import {ShiftCard} from "../Components/ShiftCard";
import { useAuth } from "../context/AuthContext";
import type { Shift } from "../types/shift";

interface ShiftsProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  currentEmployeeId: string;
}

interface ShiftDateGroup {
  date: string;
  shifts: Shift[];
}

const overlaps = (a: Shift, b: Shift): boolean => {
  if (a.date !== b.date || a.id === b.id) return false;
  return a.startTime < b.endTime && a.endTime > b.startTime;
};

const toComparableDateTime = (shift: Shift): string =>
  `${shift.date} ${shift.startTime}`;

const formatDateHeading = (dateStr: string): string => {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;

  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString("fi-FI", {
    weekday: "long",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
};

const Shifts = ({
  shifts,
  setShifts,
  currentEmployeeId,
}: ShiftsProps) => {
  const { currentUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>("ALL");

  const isManager = currentUser?.role === "manager";
  const canTakeShift = !isManager;

  const cities = useMemo(() => {
    const unbooked = shifts.filter(
      (shift) => shift.status !== "booked" && !shift.assignedTo
    );
  const uniqueCities = Array.from(
      new Set(unbooked.map((shift) => shift.city).filter(Boolean))
    );
    return uniqueCities.sort((a, b) => a.localeCompare(b, "fi"));
  }, [shifts]);

  const groupedShifts = useMemo<ShiftDateGroup[]>(() => {
    const unbooked = shifts.filter((shift) => {
      const isAvailable = shift.status !== "booked" && !shift.assignedTo;
      if (!isAvailable) return false;
      if (selectedCity === "ALL") return true;
      return shift.city.toLowerCase() === selectedCity.toLowerCase();
    });

    // Aikajärjestys: seuraava keikka ensimmäisenä
    const chronologicallySorted = [...unbooked].sort((a, b) =>
      toComparableDateTime(a).localeCompare(toComparableDateTime(b))
    );

    const groupsMap = new Map<string, Shift[]>();
    for (const shift of chronologicallySorted) {
      const existing = groupsMap.get(shift.date);
      if (existing) {
        existing.push(shift);
      } else {
        groupsMap.set(shift.date, [shift]);
      }
    }

    return Array.from(groupsMap.entries())
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, dayShifts]) => ({
        date,
        shifts: dayShifts,
      }));
  }, [shifts, selectedCity]);

  const handleTakeShift = (shiftId: number, employeeId: string) => {
    setError(null);

    if (!canTakeShift) {
      setError("Työnjohto (manager) ei voi ottaa työvuoroja.");
      return;
    }

    const target = shifts.find((s) => s.id === shiftId);
    if (!target || target.status !== "open" || target.assignedTo) {
      setError("Vuoro on jo varattu tai ei ole enää avoin.");
      return;
    }

    const myShifts = shifts.filter((s) => s.assignedTo === employeeId);
    const conflict = myShifts.find((s) => overlaps(s, target));
    if (conflict) {
      setError(
        `Vuoro menee päällekkäin oman vuorosi "${conflict.title}" (${conflict.startTime}–${conflict.endTime}) kanssa.`
      );
      return;
    }

    setShifts((prev) =>
      prev.map((s) =>
        s.id === shiftId ? { ...s, status: "booked", assignedTo: employeeId } : s
      )
    );
  };

  return (
    <section className="w-full space-y-6">
      <div className="flex flex-wrap items-center py-15 bg-(--accent-color)">
        <div className="max-w-4xl mx-auto px-8 xl:px-0">
        <div className="text-(--primary-color)">
          <p className="text-md font-semibold">
            Vapaat vuorot
          </p>
          <p className="text-sm">
            Voit suodattaa vapaita työvuoroja kaupungin mukaan. Vapaat työvuorot näytetään alkamisajankohdan mukaisessa järjestyksessä.
          </p>
        </div>

        <label className="flex items-right text-right justify-end gap-2 text-sm font-medium text-(--primary-color) pt-10">
          <span className="pt-1">Missä kaupungissa haluaisit työskennellä?:</span>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
          >
            <option value="ALL">Kaikki kaupungit</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>
      </div>
      </div>
<div className="max-w-4xl mx-auto px-8 xl:px-0">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {groupedShifts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          Valitulla kaupungilla ei ole varaamattomia vuoroja.
        </div>
      ) : (
        <div className="space-y-6">
          {groupedShifts.map((group) => (
            <div key={group.date} className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold capitalize text-slate-900">
                  {formatDateHeading(group.date)}
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  {group.shifts.length}{" "}
                  {group.shifts.length === 1 ? "vuoro" : "vuoroa"}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {group.shifts.map((shift) => (
                  <ShiftCard
                    key={shift.id}
                    shift={shift}
                    currentEmployeeId={currentEmployeeId}
                    onTakeShift={handleTakeShift}
                    disabled={!canTakeShift}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </section>
  );
};

export default Shifts;