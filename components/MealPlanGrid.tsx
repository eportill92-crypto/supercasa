"use client";

import { useState, useTransition } from "react";
import { addMeal, updateMealEntry, removeMeal, prepareMeal } from "@/lib/actions/meal-plan";
import type { MealType } from "@/lib/date-utils";
import RecipePicker, { type PickerRecipe, type PickerCategory } from "./RecipePicker";
import Avatar from "./Avatar";

type Entry = {
  id: string;
  date: Date;
  mealType: string;
  recipeId: string;
  servings: number;
  prepared: boolean;
  recipe: { name: string };
  user: { name: string | null; email: string; profileColor: string };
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

function lightBg(hex: string) {
  return `${hex}22`;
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

  const todayIso = isoDate(new Date());

  return (
    <div className="flex flex-col gap-3">
      {weekDays.map((day, i) => {
        const dayIso = isoDate(day);
        const isToday = dayIso === todayIso;
        const filledTypes = mealTypes.filter((mt) => entriesFor(day, mt).length > 0);
        const badge = isToday
          ? { label: "Hoy", className: "bg-ink text-white" }
          : filledTypes.length === 0
            ? { label: "Libre", className: "bg-black/5 text-ink-soft" }
            : filledTypes.length === mealTypes.length
              ? { label: "Completo", className: "badge-mint !inline-flex" }
              : { label: `${filledTypes.length} de ${mealTypes.length}`, className: "bg-black/5 text-ink-soft" };

        return (
          <div
            key={i}
            className={`rounded-3xl bg-white p-4 shadow-sm ${isToday ? "border-2 border-ink" : "border border-black/5"}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-logo text-lg font-bold">
                {DAY_LABELS[i]} {day.getUTCDate()}
              </h3>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge.className}`}>{badge.label}</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {mealTypes.map((mealType) => {
                const key = `${dayIso}-${mealType}`;
                const dayEntries = entriesFor(day, mealType);
                const isAdding = formTarget?.mode === "add" && formTarget.key === key;
                const band = MEAL_BAND[mealType];

                return (
                  <div key={mealType} className="flex flex-col gap-1.5 rounded-2xl p-2" style={{ background: lightBg(band.bg) }}>
                    <span className="text-[11px] font-bold" style={{ color: band.bg }}>
                      {MEAL_ICONS[mealType]} {MEAL_LABELS[mealType]}
                    </span>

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
                          {showAttribution && (
                            <Avatar name={entry.user.name} email={entry.user.email} color={entry.user.profileColor} size="xs" />
                          )}
                          {entry.prepared ? (
                            <span className="badge-mint w-fit !text-[10px]">✔ Preparada</span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => onPrepare(entry.id)}
                                className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-white transition hover:bg-mint-dark disabled:opacity-50"
                              >
                                Preparar
                              </button>
                              <button
                                type="button"
                                onClick={() => setFormTarget({ mode: "edit", key, entry })}
                                className="text-[10px] font-semibold text-ink-soft hover:text-brand"
                              >
                                Editar
                              </button>
                              <form action={removeMeal}>
                                <input type="hidden" name="id" value={entry.id} />
                                <button type="submit" className="text-[10px] font-semibold text-ink-soft hover:text-berry-text">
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
                        className="self-start text-[11px] font-semibold text-ink-soft hover:text-brand"
                      >
                        + {dayEntries.length > 0 ? "Agregar otro" : MEAL_LABELS[mealType]}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {message && <p className="text-sm font-semibold text-mint-text">{message}</p>}
    </div>
  );
}
