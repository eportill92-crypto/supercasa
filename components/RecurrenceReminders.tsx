"use client";

import { useState, useTransition } from "react";
import { addRecurrenceReminderToList, type RecurrenceReminder } from "@/lib/actions/recurrence";

// "Recordatorios por recurrencia": productos que, según tu historial de pedidos, se piden
// cada cierto tiempo más o menos regular (papel higiénico, pasta de dientes...) y ya se pasó
// (o está por cumplirse) ese intervalo desde la última vez.
export default function RecurrenceReminders({
  rows,
  viewListHref,
}: {
  rows: RecurrenceReminder[];
  viewListHref?: string;
}) {
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});
  const [isPending, startTransition] = useTransition();

  const pending = rows.filter((r) => !dismissed[r.productId]);
  if (pending.length === 0) return null;

  return (
    <section className="card bg-brand-light/50">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-logo text-xl font-bold text-ink">Se te puede estar acabando</h2>
        {viewListHref && (
          <a href={viewListHref} className="shrink-0 text-sm font-bold text-brand underline">
            Ver lista
          </a>
        )}
      </div>
      {!viewListHref && <p className="mt-1 text-sm text-ink-soft">Según cada cuánto lo has pedido antes.</p>}
      <div className="mt-3 flex flex-col divide-y divide-black/10">
        {pending.map((r) => (
          <div key={r.productId} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
            <span className="flex items-center gap-3 text-sm font-semibold">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16m0 5v-5h5" />
                </svg>
              </span>
              <span>
                {r.name}
                <span className="block font-normal text-ink-soft">
                  Lo pides cada ~{r.avgIntervalDays} días · van {r.daysSinceLast}
                </span>
              </span>
            </span>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setDismissed((d) => ({ ...d, [r.productId]: true }))}
                className="rounded-full border-2 border-black/10 bg-white px-3 py-1.5 text-xs font-bold text-ink"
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
                className="rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
              >
                Agregar
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
