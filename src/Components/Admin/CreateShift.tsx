import { CITIES } from "../../constants/cities";
import { useState, type FormEvent, type SetStateAction, type Dispatch,} from "react";
import type { Shift } from "../../types/shift";

interface CreateShiftProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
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

const CreateShift = ({ shifts, setShifts }: CreateShiftProps) => {
    const [form, setForm] = useState<NewShiftForm>(createEmptyForm);
    const [formMessage, setFormMessage] = useState<string | null>(null);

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
    setFormMessage("Uusi vuoro lisätty onnistuneesti!");
    };

  return (
    <>
      <div className="mb-8 border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
            Lisää uusi vuoro
            </h2>
            {formMessage && (
            <p className="mt-2 ml-5 text-xs font-medium text-emerald-700">
                {formMessage}
            </p>
            )}
        </div>
        <form
          onSubmit={handleCreateShift}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
            <div>
              <label
                htmlFor="shift-title"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Vuoron otsikko
              </label>
              <input
                id="shift-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Esim. Kotisiivous"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="shift-customer"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Asiakas
              </label>
              <input
                id="shift-customer"
                type="text"
                required
                value={form.customer}
                onChange={(e) => handleChange("customer", e.target.value)}
                placeholder="Asiakkaan nimi"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="shift-city"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Kaupunki
              </label>
              <select
                id="shift-city"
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
              <label
                htmlFor="shift-address"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Katuosoite
              </label>
              <input
                id="shift-address"
                type="text"
                required
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Esim. Mannerheimintie 10"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="shift-zipcode"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Postinumero
              </label>
              <input
                id="shift-zipcode"
                type="text"
                required
                value={form.zipcode}
                onChange={(e) => handleChange("zipcode", e.target.value)}
                placeholder="00100"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="shift-date"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Päivämäärä
              </label>
              <input
                id="shift-date"
                type="date"
                required
                value={form.date}
                onChange={(e) => handleChange("date", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="shift-start-time"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Alkuaika
              </label>
              <input
                id="shift-start-time"
                type="time"
                required
                value={form.startTime}
                onChange={(e) => handleChange("startTime", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="shift-end-time"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Loppuaika
              </label>
              <input
                id="shift-end-time"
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
                className="w-full bg-(--accent-color) px-4 py-2 text-sm font-semibold text-white hover:bg-(--focus-color) cursor-pointer"
              >
                Luo uusi työvuoro
              </button>
            </div>
        </form>
      </div>
    </>
  )
}

export default CreateShift