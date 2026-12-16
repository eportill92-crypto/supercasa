"use client";

import { useState, useTransition } from "react";
import { addMeal } from "@/lib/actions/meal-plan";
import { getMonday, addDays, MEAL_TYPES, type MealType } from "@/lib/date-utils";

const DAY_LABEL = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MEAL_LABEL: Record<MealType, string> = { desayuno: "Desayuno", comida: "Comida", cena: "Cena", snack: "Snack" };

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export default function AddToWeekButton({ recipeId, defaultServings }: { recipeId: string; defaultServings: number }) {
  const [open, setOpen] = useState(false);
  const monday = getMonday(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const [date, setDate] = useState(isoDate(new Date()));
  const [mealType, setMealType] = useState<MealType>("comida");
  const [servings, setServings] = useState(defaultServings);
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  function submit() {
    startTransition(async () => {
      await addMeal({ date, mealType, recipeId, servings });
      setDone(true);
      setTimeout(() => setDone(false), 2000);
      setOpen(false);
    });
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-secondary">
        {done ? "✅ Agregada a tu semana" : "📅 Agregar a mi semana"}
      </button>
    );
  }

  return (
    <div className="card flex flex-col gap-3">
      <div>
        <label className="text-xs font-bold text-ink-soft">Día</label>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {days.map((d, i) => {
            const iso = isoDate(d);
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setDate(iso)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${date === iso ? "bg-ink text-white" : "border-2 border-black/10 bg-white"}`}
              >
                {DAY_LABEL[i]}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <label className="text-xs font-bold text-ink-soft">Comida</label>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {MEAL_TYPES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMealType(m)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${mealType === m ? "bg-ink text-white" : "border-2 border-black/10 bg-white"}`}
            >
              {MEAL_LABEL[m]}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs font-bold text-ink-soft">Porciones</label>
        <input
          type="number"
          min={1}
          value={servings}
          onChange={(e) => setServings(Math.max(1, Number(e.target.value)))}
          className="input w-20"
        />
      </div>
      <div className="flex gap-2">
        <button type="button" disabled={isPending} onClick={submit} className="btn-primary flex-1">
          {isPending ? "Agregando..." : `Agregar a ${DAY_LABEL[days.findIndex((d) => isoDate(d) === date)] ?? ""} · ${MEAL_LABEL[mealType]}`}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
          Cancelar
        </button>
      </div>
    </div>
  );
}
