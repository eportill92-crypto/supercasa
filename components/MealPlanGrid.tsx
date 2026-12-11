"use client";

import { useState, useTransition } from "react";
import { addMeal, updateMealEntry, removeMeal, prepareMeal } from "@/lib/actions/meal-plan";
import type { MealType } from "@/lib/date-utils";
import RecipePicker, { type PickerRecipe, type PickerCategory } from "./RecipePicker";

type Entry = {
  id: string;
  date: Date;
  mealType: string;
  recipeId: string;
  servings: number;
  prepared: boolean;
  recipe: { name: string };
  user: { name: string | null; email: string };
};

const MEAL_LABELS: Record<MealType, string> = {
  desayuno: "Desayuno",
  comida: "Comida",
  cena: "Cena",
  snack: "Snack",
};

const MEAL_ICONS: Record<MealType, string> = {
  desayuno: "🌅",
  comida: "🍲",
  cena: "🌙",
  snack: "🍎",
};

const MEAL_BAND: Record<MealType, { bg: string; dark?: boolean }> = {
  desayuno: { bg: "#e3a157" },
  comida: { bg: "#8a4fe8" },
  cena: { bg: "#5b2366" },
  snack: { bg: "#b7d1ea", dark: true },
};

const DAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

type FormTarget = { mode: "add"; key: string; date: Date; mealType: MealType } | { mode: "edit"; key: string; entry: Entry };

export default function MealPlanGrid({
  weekDays,
  entries,
  recipes,
  categories,
  mealTypes,
  showAttribution = false,
}: {
  weekDays: Date[];
  entries: Entry[];
  recipes: PickerRecipe[];
  categories: PickerCategory[];
  mealTypes: readonly MealType[];
  showAttribution?: boolean;
}) {
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function entriesFor(date: Date, mealType: MealType) {
    const iso = isoDate(date);
    return entries.filter((e) => isoDate(e.date) === iso && e.mealType === mealType);
  }

  function onAdd(date: Date, mealType: MealType, recipeId: string, servings: number) {
    startTransition(async () => {
      await addMeal({ date: isoDate(date), mealType, recipeId, servings });
      setFormTarget(null);
    });
  }

  function onUpdate(entryId: string, recipeId: string, servings: number) {
    startTransition(async () => {
      await updateMealEntry({ entryId, recipeId, servings });
      setFormTarget(null);
    });
  }

  function onPrepare(entryId: string) {
    setMessage(null);
    startTransition(async () => {
      const res = await prepareMeal(entryId);
      setMessage(res.message);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="card overflow-x-auto !p-3">
        <table className="w-full border-separate border-spacing-2 text-sm">
          <thead>
            <tr>
              <th className="w-20" />
              {weekDays.map((d, i) => (
                <th key={i} className="text-left text-xs font-bold text-ink-soft">
                  {DAY_LABELS[i]} {d.getUTCDate()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mealTypes.map((mealType) => (
              <tr key={mealType}>
                <td className="align-top">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${MEAL_BAND[mealType].dark ? "text-ink" : "text-white"}`}
                    style={{ background: MEAL_BAND[mealType].bg }}
                  >
                    {MEAL_ICONS[mealType]} {MEAL_LABELS[mealType]}
                  </span>
                </td>
                {weekDays.map((day, i) => {
                  const key = `${isoDate(day)}-${mealType}`;
                  const dayEntries = entriesFor(day, mealType);
                  const isAdding = formTarget?.mode === "add" && formTarget.key === key;

                  return (
                    <td
                      key={i}
                      className="min-w-[160px] rounded-2xl border border-black/5 bg-cream/60 p-2 align-top"
                    >
                      <div className="flex flex-col gap-1.5">
                        {dayEntries.map((entry) =>
                          formTarget?.mode === "edit" && formTarget.entry.id === entry.id ? (
                            <RecipePicker
                              key={entry.id}
                              recipes={recipes}
                              categories={categories}
                              initialRecipeId={entry.recipeId}
                              initialServings={entry.servings}
                              onCancel={() => setFormTarget(null)}
                              onSubmit={(recipeId, servings) => onUpdate(entry.id, recipeId, servings)}
                            />
                          ) : (
                            <div key={entry.id} className="flex flex-col gap-1">
                              <span className="break-words text-xs font-bold text-ink">{entry.recipe.name}</span>
                              <span className="text-xs text-ink-soft">{entry.servings} porciones</span>
                              {showAttribution && (
                                <span className="text-xs text-ink-soft">
                                  agregó {entry.user.name ?? entry.user.email.split("@")[0]}
                                </span>
                              )}
                              {entry.prepared ? (
                                <span className="badge-mint w-fit">✔ Preparada</span>
                              ) : (
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => onPrepare(entry.id)}
                                    className="rounded-full bg-mint px-2.5 py-1 text-xs font-bold text-white transition hover:bg-mint-dark disabled:opacity-50"
                                  >
                                    Preparar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setFormTarget({ mode: "edit", key, entry })}
                                    className="text-xs font-semibold text-ink-soft hover:text-brand"
                                  >
                                    Editar
                                  </button>
                                  <form action={removeMeal}>
                                    <input type="hidden" name="id" value={entry.id} />
                                    <button
                                      type="submit"
                                      className="text-xs font-semibold text-ink-soft hover:text-berry-text"
                                    >
                                      Quitar
                                    </button>
                                  </form>
                                </div>
                              )}
                            </div>
                          )
                        )}

                        {isAdding ? (
                          <RecipePicker
                            recipes={recipes}
                            categories={categories}
                            onCancel={() => setFormTarget(null)}
                            onSubmit={(recipeId, servings) => onAdd(day, mealType, recipeId, servings)}
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => setFormTarget({ mode: "add", key, date: day, mealType })}
                            className="self-start text-xs font-semibold text-ink-soft hover:text-brand"
                          >
                            + Agregar platillo
                          </button>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {message && <p className="text-sm font-semibold text-mint-text">{message}</p>}
    </div>
  );
}
