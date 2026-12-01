import { useState, type Dispatch, type SetStateAction } from "react";
import type { Shift } from "../types/shift";

interface OmatVuorotProps {
  shifts: Shift[];
  setShifts: Dispatch<SetStateAction<Shift[]>>;
  currentEmployeeId: string;
  currentEmployeeName?: string;
}

const MyPage = ({
  shifts,
  setShifts,
  currentEmployeeId,
  currentEmployeeName,
}: OmatVuorotProps) => {
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const myShifts = shifts
    .filter((shift) => shift.assignedTo === currentEmployeeId)
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
    );

  const handleReleaseShift = (shiftId: number) => {
    const target = shifts.find((s) => s.id === shiftId);

    setShifts((prev) =>
      prev.map((shift) => {
        if (shift.id !== shiftId || shift.assignedTo !== currentEmployeeId) {
          return shift;
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { assignedTo: _removed, ...rest } = shift;
        return {
          ...rest,
          status: "open",
        };
      })
    );

    setConfirmingId(null);
    if (target) {
      setFeedback(`Vuoro "${target.title}" vapautettiin takaisin avoimeksi.`);
    }
  };

  return (
    <section className="w-full max-w-4xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <p className="mt-1 text-sm text-slate-600">
            {currentEmployeeName
              ? `Hei, ${currentEmployeeName}!`
              : `Työntekijä-ID: ${currentEmployeeId}`}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Omat vuorot
          </h2>

        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          Varattuja vuoroja: {myShifts.length}
        </span>
      </div>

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

      {myShifts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-800">
            Sinulla ei ole tällä hetkellä varattuja vuoroja.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Voit varata uusia vuoroja Avoimet vuorot -näkymästä.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {myShifts.map((shift) => {
            const isConfirming = confirmingId === shift.id;

            return (
              <article
                key={shift.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {shift.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {shift.customer}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                      Varattu sinulle
                    </span>
                  </div>

                  <dl className="mt-4 space-y-2 text-sm text-slate-700">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Päivä ja kellonaika
                      </dt>
                      <dd className="font-medium text-slate-900">
                        {shift.date} · {shift.startTime}–{shift.endTime}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Osoite
                      </dt>
                      <dd className="text-slate-800">{shift.address}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleReleaseShift(shift.id)}
                        className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
                      >
                        Vahvista vapautus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        Peruuta
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingId(shift.id)}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
                    >
                      Vapauta vuoro
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default MyPage;