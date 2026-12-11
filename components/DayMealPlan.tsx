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
const MEAL_ICONS: Record<MealType, string> = { desayuno: "☀️", comida: "🍵", cena: "🌙", snack: "🍎" };
export const MEAL_BAND: Record<MealType, { bg: string; dark?: boolean }> = {
  desayuno: { bg: "#e3a157" },
  comida: { bg: "#8a4fe8" },
  cena: { bg: "#5b2366" },
  snack: { bg: "#b7d1ea", dark: true },
};

type FormTarget = { mode: "add"; mealType: MealType } | { mode: "edit"; entry: Entry };

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default function DayMealPlan({
  day,
  entries,
  recipes,
  categories,
  mealTypes,
  showAttribution = false,
}: {
  day: Date;
  entries: Entry[];
  recipes: PickerRecipe[];
  categories: PickerCategory[];
  mealTypes: readonly MealType[];
  showAttribution?: boolean;
}) {
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function entriesFor(mealType: MealType) {
    const iso = isoDate(day);
    return entries.filter((e) => isoDate(e.date) === iso && e.mealType === mealType);
  }

  function onAdd(mealType: MealType, recipeId: string, servings: number) {
    startTransition(async () => {
      await addMeal({ date: isoDate(day), mealType, recipeId, servings });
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
      {mealTypes.map((mealType) => {
        const mealEntries = entriesFor(mealType);
        const isAdding = formTarget?.mode === "add" && formTarget.mealType === mealType;

        return (
          <div key={mealType} className="card flex flex-col gap-2 !p-4">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${MEAL_BAND[mealType].dark ? "text-ink" : "text-white"}`}
                style={{ background: MEAL_BAND[mealType].bg }}
              >
                {MEAL_ICONS[mealType]}
              </span>
              <span className="font-logo text-lg font-bold text-ink">{MEAL_LABELS[mealType]}</span>
            </div>

            <div className="flex flex-col gap-1.5">
              {mealEntries.map((entry) =>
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
                  <div key={entry.id} className="flex flex-wrap items-center gap-2">
                    <span className="break-words text-sm font-bold">{entry.recipe.name}</span>
                    <span className="text-xs text-ink-soft">{entry.servings} 👤</span>
                    {showAttribution && (
                      <span className="text-xs text-ink-soft">
                        — agregó {entry.user.name ?? entry.user.email.split("@")[0]}
                      </span>
                    )}
                    {entry.prepared ? (
                      <span className="badge-mint">✔ Preparada</span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setFormTarget({ mode: "edit", entry })}
                          className="text-xs font-semibold text-brand-text underline"
                        >
                          Editar
                        </button>
                        <form action={removeMeal}>
                          <input type="hidden" name="id" value={entry.id} />
                          <button type="submit" className="text-xs font-semibold text-ink-soft hover:text-berry-text">
                            Quitar
                          </button>
                        </form>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => onPrepare(entry.id)}
                          className="ml-auto rounded-full bg-mint px-3 py-1.5 text-xs font-bold text-white transition hover:bg-mint-dark disabled:opacity-50"
                        >
                          Preparar
                        </button>
                      </>
                    )}
                  </div>
                )
              )}

              {isAdding ? (
                <RecipePicker
                  recipes={recipes}
                  categories={categories}
                  onCancel={() => setFormTarget(null)}
                  onSubmit={(recipeId, servings) => onAdd(mealType, recipeId, servings)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setFormTarget({ mode: "add", mealType })}
                  className={
                    mealEntries.length > 0
                      ? "flex items-center gap-1 self-start text-sm font-bold text-brand"
                      : "flex w-full items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-black/15 py-2.5 text-sm font-bold text-brand"
                  }
                >
                  <span aria-hidden>+</span> {mealEntries.length > 0 ? "Otro platillo" : "Agregar platillo"}
                </button>
              )}
            </div>
          </div>
        );
      })}
      {message && <p className="text-sm font-semibold text-mint-text">{message}</p>}
    </div>
  );
}
