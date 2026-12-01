import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import type { Shift, ShiftStatus } from "../types/shift";
import type { User } from "../types/user";
import { CITIES, type City } from "../constants/cities";

interface AdminProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  users?: User[];
  onResetShifts?: () => void;
}

interface AdminFormState {
  title: string;
  customer: string;
  address: string;
  city: City;
  zipcode: string;
  date: string;
  startTime: string;
  endTime: string;
  assignedTo: string;
}

const initialFormState: AdminFormState = {
  title: "",
  customer: "",
  address: "",
  city: "Helsinki",
  zipcode: "",
  date: "2026-12-03",
  startTime: "08:00",
  endTime: "12:00",
  assignedTo: "",
};

const Admin = ({
  shifts,
  setShifts,
  users = [],
  onResetShifts,
}: AdminProps) => {
  const [form, setForm] = useState<AdminFormState>(initialFormState);
  const [statusFilter, setStatusFilter] = useState<"all" | ShiftStatus>("all");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const getUserName = (userId?: string) => {
    if (!userId) return "Ei osoitettu";
    const found = users.find((u) => u.id === userId);
    return found ? `${found.name} (${found.id})` : userId;
  };

  const handleCreateShift = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const title = form.title.trim();
    const customer = form.customer.trim();
    const address = form.address.trim();
    const zipcode = form.zipcode.trim();

    if (!title || !customer || !address || !zipcode) {
      setError("Täytä otsikko, asiakas, osoite ja postinumero.");
      return;
    }

    if (!CITIES.includes(form.city)) {
      setError("Valitse kaupunki listasta.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setError("Päättymisajan täytyy olla alkamisajan jälkeen.");
      return;
    }

    const nextId =
      shifts.length > 0 ? Math.max(...shifts.map((s) => s.id)) + 1 : 1;

    const hasAssignee = form.assignedTo.trim().length > 0;
    const newShift: Shift = {
      id: nextId,
      title,
      customer,
      address,
      city: form.city,
      zipcode,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      status: hasAssignee ? "booked" : "open",
      ...(hasAssignee ? { assignedTo: form.assignedTo.trim() } : {}),
    };

    setShifts((prev) => [...prev, newShift]);
    setForm(initialFormState);
    setFeedback(`Uusi vuoro "${newShift.title}" (${newShift.city}) lisättiin.`);
  };

  const handleReleaseShift = (shiftId: number) => {
    setError(null);
    const target = shifts.find((s) => s.id === shiftId);

    setShifts((prev) =>
      prev.map((shift) => {
        if (shift.id !== shiftId) return shift;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { assignedTo: _removed, ...rest } = shift;
        return {
          ...rest,
          status: "open",
        };
      })
    );

    if (target) {
      setFeedback(`Vuoro "${target.title}" merkittiin avoimeksi.`);
    }
  };

  const handleDeleteShift = (shiftId: number) => {
    setError(null);
    const target = shifts.find((s) => s.id === shiftId);

    setShifts((prev) => prev.filter((shift) => shift.id !== shiftId));

    if (target) {
      setFeedback(`Vuoro "${target.title}" poistettiin.`);
    }
  };

  const filteredShifts = shifts
    .filter((shift) =>
      statusFilter === "all" ? true : shift.status === statusFilter
    )
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
    );

  return (
    <section className="w-full max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Työnjohto – Vuorojen hallinta
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Luo uusia siivousvuoroja, seuraa varauksia ja vapauta tai poista vuoroja.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Vuoroja yhteensä: {shifts.length}
          </span>
          {onResetShifts && (
            <button
              type="button"
              onClick={() => {
                onResetShifts();
                setFeedback("Oletusvuorot palautettiin.");
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Palauta oletukset
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Piilota
          </button>
        </div>
      )}

      {/* Uuden vuoron luontilomake */}
      <form
        onSubmit={handleCreateShift}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h3 className="text-base font-semibold text-slate-900">Luo uusi vuoro</h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
            <span>Vuoron otsikko</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Esim. Toimistosiivous – Pasila"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
            <span>Asiakas</span>
            <input
              type="text"
              value={form.customer}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, customer: e.target.value }))
              }
              placeholder="Esim. Oy Pasilan Talo"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
            <span>Katuosoite</span>
            <input
              type="text"
              value={form.address}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, address: e.target.value }))
              }
              placeholder="Esim. Ratapihantie 9"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
            <span>Kaupunki</span>
            <select
              value={form.city}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, city: e.target.value as City }))
              }
              required
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
            <span>Postinumero</span>
            <input
              type="text"
              value={form.zipcode}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, zipcode: e.target.value }))
              }
              placeholder="Esim. 00520"
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
            <span>Päivämäärä</span>
            <input
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, date: e.target.value }))
              }
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
              <span>Alkaa</span>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, startTime: e.target.value }))
                }
                required
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
              <span>Päättyy</span>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, endTime: e.target.value }))
                }
                required
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
            <span>Osoita työntekijälle (valinnainen)</span>
            <select
              value={form.assignedTo}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, assignedTo: e.target.value }))
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Jätä avoimeksi</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.id})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
          >
            Lisää vuoro
          </button>
        </div>
      </form>

      {/* Kaikkien vuorojen hallintalista */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">
            Kaikki vuorot ({filteredShifts.length})
          </h3>

          <div className="flex items-center gap-1.5">
            {(
              [
                { key: "all", label: "Kaikki" },
                { key: "open", label: "Avoimet" },
                { key: "booked", label: "Varatut" },
                { key: "cancelled", label: "Perutut" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === tab.key
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredShifts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
            Valitulla rajauksella ei ole vuoroja.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredShifts.map((shift) => (
              <article
                key={shift.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">
                      {shift.title}
                    </h4>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        shift.status === "open"
                          ? "bg-emerald-100 text-emerald-800"
                          : shift.status === "booked"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {shift.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {shift.customer} · {shift.address}, {shift.zipcode} {shift.city}
                  </p>
                  <p className="text-xs font-medium text-slate-800">
                    {shift.date} · {shift.startTime}–{shift.endTime} · Tekijä:{" "}
                    {getUserName(shift.assignedTo)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {shift.assignedTo || shift.status !== "open" ? (
                    <button
                      type="button"
                      onClick={() => handleReleaseShift(shift.id)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                    >
                      Avaa vuoro
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => handleDeleteShift(shift.id)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    Poista
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Admin;