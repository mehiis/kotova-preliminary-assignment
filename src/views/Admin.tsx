import {
  useMemo,
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import PendingRequestsSection from "../Components/PendingRequestSection";
import { CITIES } from "../constants/cities";
import type { Shift } from "../types/shift";
import type { User } from "../types/user";

interface AdminProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  users: User[];
  onResetShifts?: () => void;
}

interface NewShiftForm {
  title: string;
  customer: string;
  address: string;
  city: string;
  zipcode: string;
  date: string;
  startTime: string;
  endTime: string;
}

const createEmptyForm = (): NewShiftForm => ({
  title: "",
  customer: "",
  address: "",
  city: CITIES[0] ?? "Helsinki",
  zipcode: "",
  date: "",
  startTime: "08:00",
  endTime: "16:00",
});

const getUserPhone = (user: User): string | undefined => {
  const record = user as User & { phone?: string; phoneNumber?: string };
  return record.phone ?? record.phoneNumber;
};

const getShiftStartDate = (shift: Shift): Date => {
  return new Date(`${shift.date}T${shift.startTime}:00`);
};

const getShiftEndDate = (shift: Shift): Date => {
  return new Date(`${shift.date}T${shift.endTime}:00`);
};

const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

const Admin = ({ shifts, setShifts, users, onResetShifts }: AdminProps) => {
  const [form, setForm] = useState<NewShiftForm>(createEmptyForm);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [expandedShiftIds, setExpandedShiftIds] = useState<number[]>([]);
  const [onlyUrgent48h, setOnlyUrgent48h] = useState(false);

  const userById = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  const { urgentUnassignedShifts, openShifts, confirmedUpcomingShifts } =
    useMemo(() => {
      const now = new Date();
      const nowMs = now.getTime();

      const sortByStart = (a: Shift, b: Shift) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);

      const urgent: Shift[] = [];
      const open: Shift[] = [];
      const confirmed: Shift[] = [];

      shifts.forEach((shift) => {
        if (shift.status === "cancelled") return;

        const startMs = getShiftStartDate(shift).getTime();
        const endMs = getShiftEndDate(shift).getTime();

        const isUnassigned = shift.status === "open" && !shift.assignedTo;
        const diffMs = startMs - nowMs;
        const startsWithin48h = diffMs >= 0 && diffMs <= FORTY_EIGHT_HOURS_MS;

        if (isUnassigned) {
          if (startsWithin48h) {
            urgent.push(shift);
          }
          open.push(shift);
          return;
        }

        if (shift.status === "booked" && shift.assignedTo && endMs >= nowMs) {
          confirmed.push(shift);
        }
      });

      return {
        urgentUnassignedShifts: urgent.sort(sortByStart),
        openShifts: open.sort(sortByStart),
        confirmedUpcomingShifts: confirmed.sort(sortByStart),
      };
    }, [shifts]);

  const displayedOpenShifts = onlyUrgent48h
    ? urgentUnassignedShifts
    : openShifts;

  const toggleExpanded = (shiftId: number) => {
    setExpandedShiftIds((prev) =>
      prev.includes(shiftId)
        ? prev.filter((id) => id !== shiftId)
        : [...prev, shiftId]
    );
  };

  const handleChange = (field: keyof NewShiftForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateShift = (e: FormEvent) => {
    e.preventDefault();
    setFormMessage(null);

    const nextId =
      shifts.length > 0 ? Math.max(...shifts.map((s) => s.id)) + 1 : 1;

    const newShift: Shift = {
      id: nextId,
      title: form.title.trim(),
      customer: form.customer.trim(),
      address: form.address.trim(),
      city: form.city,
      zipcode: form.zipcode.trim(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      status: "open",
      assignedTo: undefined,
      releaseRequestedBy: undefined,
      pendingClaimBy: undefined,
      releaseStatus: "none",
    };

    setShifts((prev) => [...prev, newShift]);
    setForm(createEmptyForm());
    setFormMessage("Uusi vuoro lisätty.");
  };

  const handleCancelShift = (shiftId: number) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId
          ? {
              ...shift,
              status: "cancelled",
              releaseRequestedBy: undefined,
              pendingClaimBy: undefined,
              releaseStatus: "none",
            }
          : shift
      )
    );
  };

  const renderShiftCard = (shift: Shift, isUrgent = false) => {
    const assignee = shift.assignedTo
      ? userById.get(shift.assignedTo)
      : undefined;
    const assigneeName = assignee?.name ?? shift.assignedTo ?? "Ei jaettu";
    const assigneePhone = assignee ? getUserPhone(assignee) : undefined;
    const isExpanded = expandedShiftIds.includes(shift.id);

    const requester = shift.releaseRequestedBy
      ? userById.get(shift.releaseRequestedBy)
      : undefined;
    const claimer = shift.pendingClaimBy
      ? userById.get(shift.pendingClaimBy)
      : undefined;

    return (
      <div
        key={shift.id}
        className={`rounded-lg border p-4 transition-colors ${
          isUrgent ? "border-rose-300 bg-rose-50/40" : "border-slate-200"
        }`}
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-900">
                {shift.title}
              </span>
              {isUrgent && (
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                  Alkaa alle 48 h · Ei tekijää
                </span>
              )}
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {shift.status === "open" ? "Vapaa" : "Vahvistettu"}
              </span>
              {shift.releaseStatus !== "none" && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  {shift.releaseStatus === "pending_release"
                    ? "Vapautuspyyntö"
                    : "Otopyyntö odottaa"}
                </span>
              )}
            </div>

            <p className="mt-1 text-sm text-slate-600">
              {shift.date} · {shift.startTime}–{shift.endTime} · {shift.city}
            </p>
            <p className="text-xs text-slate-500">
              Asiakas: {shift.customer} · Tekijä: {assigneeName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => toggleExpanded(shift.id)}
              aria-expanded={isExpanded}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {isExpanded ? "Piilota tiedot" : "Näytä tiedot"}
            </button>

            {shift.status !== "cancelled" && (
              <button
                type="button"
                onClick={() => handleCancelShift(shift.id)}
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
              <dl className="space-y-1">
                <div>
                  <dt className="inline font-medium text-slate-500">
                    Vuoro-ID:{" "}
                  </dt>
                  <dd className="inline">#{shift.id}</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-slate-500">
                    Asiakas:{" "}
                  </dt>
                  <dd className="inline">{shift.customer}</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-slate-500">
                    Osoite:{" "}
                  </dt>
                  <dd className="inline">
                    {shift.address}, {shift.zipcode} {shift.city}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-medium text-slate-500">
                    Ajankohta:{" "}
                  </dt>
                  <dd className="inline">
                    {shift.date} klo {shift.startTime}–{shift.endTime}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg bg-slate-50 p-3.5">
              <h3 className="mb-2 font-semibold text-slate-900">
                Tekijän tiedot
              </h3>
              {assignee ? (
                <dl className="space-y-1">
                  <div>
                    <dt className="inline font-medium text-slate-500">
                      Nimi:{" "}
                    </dt>
                    <dd className="inline">{assignee.name}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-slate-500">
                      Sähköposti:{" "}
                    </dt>
                    <dd className="inline">{assignee.email}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-slate-500">
                      Puhelinnumero:{" "}
                    </dt>
                    <dd className="inline">
                      {assigneePhone ?? "Ei puhelinnumeroa"}
                    </dd>
                  </div>
                </dl>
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
                      Ottopyyntö: <strong>{claimer.name}</strong> (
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

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vuorohallinta</h1>
          <p className="text-sm text-slate-600">
            Käsittele vapautus- ja otopyynnöt, luo uusia vuoroja ja seuraa tilanteita.
          </p>
        </div>

        {onResetShifts && (
          <button
            type="button"
            onClick={onResetShifts}
            className="self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer sm:self-auto"
          >
            Nollaa demo
          </button>
        )}
      </div>

      {/* 1. Vapautus- ja otopyyntöjen hyväksyntä */}
      <PendingRequestsSection
        shifts={shifts}
        setShifts={setShifts}
        users={users}
      />

      {/* 2. Uuden vuoron lisäyslomake */}
      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Lisää uusi vuoro
        </h2>

        <form
          onSubmit={handleCreateShift}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Vuoron otsikko
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="Esim. Kotisiivous"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Asiakas
            </label>
            <input
              type="text"
              required
              value={form.customer}
              onChange={(e) => handleChange("customer", e.target.value)}
              placeholder="Asiakkaan nimi"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Kaupunki
            </label>
            <select
              value={form.city}
              onChange={(e) => handleChange("city", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Katuosoite
            </label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => handleChange("address", e.target.value)}
              placeholder="Esim. Mannerheimintie 10"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Postinumero
            </label>
            <input
              type="text"
              required
              value={form.zipcode}
              onChange={(e) => handleChange("zipcode", e.target.value)}
              placeholder="00100"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Päivämäärä
            </label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => handleChange("date", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Alkuaika
            </label>
            <input
              type="time"
              required
              value={form.startTime}
              onChange={(e) => handleChange("startTime", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Loppuaika
            </label>
            <input
              type="time"
              required
              value={form.endTime}
              onChange={(e) => handleChange("endTime", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-(--accent-color) px-4 py-2 text-sm font-semibold text-white hover:bg-(--focus-color) cursor-pointer"
            >
              Lisää vuoro
            </button>
          </div>
        </form>

        {formMessage && (
          <p className="mt-3 text-xs font-medium text-emerald-700">
            {formMessage}
          </p>
        )}
      </div>

      {/* 3. Vapaat vuorot + 48 h suodatintäppä */}
      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Vapaat vuorot ({displayedOpenShifts.length})
            </h2>
            <p className="text-xs text-slate-600">
              Vuorot, joille ei ole vielä vahvistettu tekijää.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyUrgent48h}
              onChange={(e) => setOnlyUrgent48h(e.target.checked)}
              className="h-4 w-4 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
            />
            <span>
              Vain alle 48 h sisällä alkavat ilman tekijää (
              {urgentUnassignedShifts.length})
            </span>
          </label>
        </div>

        {displayedOpenShifts.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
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
              return renderShiftCard(shift, isUrgent);
            })}
          </div>
        )}
      </div>

      {/* 4. Vahvistetut tulevat vuorot */}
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
            {confirmedUpcomingShifts.map((shift) => renderShiftCard(shift))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Admin;