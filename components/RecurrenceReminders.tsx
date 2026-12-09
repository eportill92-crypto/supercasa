"use client";

import { useState, useTransition } from "react";
import { addRecurrenceReminderToList, type RecurrenceReminder } from "@/lib/actions/recurrence";

// "Recordatorios por recurrencia": productos que, según tu historial de pedidos, se piden
// cada cierto tiempo más o menos regular (papel higiénico, pasta de dientes...) y ya se pasó
// (o está por cumplirse) ese intervalo desde la última vez.
export default function RecurrenceReminders({ rows }: { rows: RecurrenceReminder[] }) {
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});
  const [isPending, startTransition] = useTransition();

  const pending = rows.filter((r) => !dismissed[r.productId]);
  if (pending.length === 0) return null;

  return (
    <section className="card border-sun/30 bg-sun-light/40">
      <h2 className="flex items-center gap-2 font-bold text-sun-text">
        <span>🔁</span> Se te puede estar acabando
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Según cada cuánto lo has pedido antes.</p>
      <div className="mt-3 flex flex-col divide-y divide-black/5">
        {pending.map((r) => (
          <div key={r.productId} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
            <span className="text-sm font-semibold">
              {r.name}{" "}
              <span className="text-ink-soft">
                · lo pides cada ~{r.avgIntervalDays} días, van {r.daysSinceLast}
              </span>
            </span>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setDismissed((d) => ({ ...d, [r.productId]: true }))}
                className="rounded-full border-2 border-black/10 bg-white px-3 py-1 text-xs font-bold text-ink"
              >
                Ya tengo
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    const fd = new FormData();
                    fd.set("productId", r.productId);
                    await addRecurrenceReminderToList(fd);
                    setDismissed((d) => ({ ...d, [r.productId]: true }));
                  })
                }
                className="rounded-full bg-sun px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
              >
                Agregar a mi lista
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
