"use client";

import { useState, useTransition } from "react";
import { confirmPantryBasic, type PantryBasicRow } from "@/lib/actions/meal-plan";

// Paso final de "planear tu semana": junta los básicos de despensa que tus recetas usan
// (aceite, sal, orégano...) y te pregunta uno por uno si ya lo tienes o si lo agregamos a tu
// lista, en vez de asumir que toda cocina los tiene.
export default function PantryBasicsChecklist({ rows }: { rows: PantryBasicRow[] }) {
  const [resolved, setResolved] = useState<Record<string, "tengo" | "agregado">>({});
  const [isPending, startTransition] = useTransition();

  if (rows.length === 0) return null;

  const pending = rows.filter((r) => !resolved[r.name]);

  return (
    <section className="card">
      <h2 className="flex items-center gap-2 font-logo text-xl font-bold text-ink">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-base">
          🧂
        </span>
        Básicos de despensa
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Tus recetas de esta semana usan esto. ¿Ya lo tienes?</p>
      {pending.length === 0 ? (
        <p className="mt-3 text-sm font-semibold text-mint-text">Listo, ya resolviste todos. ✅</p>
      ) : (
        <div className="mt-3 flex flex-col divide-y divide-black/5">
          {pending.map((row) => (
            <div key={row.name} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
              <span className="text-sm font-semibold">
                {row.name} <span className="text-ink-soft">· {row.quantity} {row.unit}</span>
              </span>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setResolved((r) => ({ ...r, [row.name]: "tengo" }))}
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
                      fd.set("name", row.name);
                      fd.set("unit", row.unit);
                      fd.set("quantity", String(row.quantity));
                      await confirmPantryBasic(fd);
                      setResolved((r) => ({ ...r, [row.name]: "agregado" }));
                    })
                  }
                  className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
                >
                  Agrégalo
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
