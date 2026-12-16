"use client";

import { useMemo, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { addMeal } from "@/lib/actions/meal-plan";
import { getMonday, addDays, type MealType } from "@/lib/date-utils";

type Recipe = {
  id: string;
  name: string;
  recipeCategoryName: string | null;
  haveCount: number;
  totalCount: number;
  prepMinutes: number | null;
  servings: number;
};

const MEAL_TABS: { value: MealType; label: string; categoryName: string }[] = [
  { value: "desayuno", label: "Desayuno", categoryName: "Desayunos" },
  { value: "comida", label: "Comida", categoryName: "Comidas" },
  { value: "cena", label: "Cena", categoryName: "Cenas" },
  { value: "snack", label: "Snack", categoryName: "Snacks" },
];

const DAY_LABEL = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const FULL_DAY_LABEL = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

type Filter = "todas" | "tengo" | "rapidas" | "tastelists";

export default function WhatToEatModal({
  recipes,
  followedRecipeIds,
  defaultMealType = "cena",
}: {
  recipes: Recipe[];
  followedRecipeIds: string[];
  defaultMealType?: MealType;
}) {
  const [open, setOpen] = useState(false);
  const [mealType, setMealType] = useState<MealType>(defaultMealType);
  const [filter, setFilter] = useState<Filter>("todas");
  const [query, setQuery] = useState("");
  const monday = getMonday(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const [date, setDate] = useState(isoDate(new Date()));
  const [isPending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const followedSet = useMemo(() => new Set(followedRecipeIds), [followedRecipeIds]);

  const activeTab = MEAL_TABS.find((t) => t.value === mealType)!;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (r.recipeCategoryName !== activeTab.categoryName) return false;
      if (q && !r.name.toLowerCase().includes(q)) return false;
      if (filter === "tengo" && !(r.totalCount > 0 && r.haveCount === r.totalCount)) return false;
      if (filter === "rapidas" && !(r.prepMinutes != null && r.prepMinutes <= 30)) return false;
      if (filter === "tastelists" && !followedSet.has(r.id)) return false;
      return true;
    });
  }, [recipes, activeTab, query, filter, followedSet]);

  function onConfirm() {
    const recipe = filtered.find((r) => r.id === selectedId) ?? recipes.find((r) => r.id === selectedId);
    if (!recipe) return;
    startTransition(async () => {
      await addMeal({ date, mealType, recipeId: recipe.id, servings: recipe.servings });
      setSelectedId(null);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    });
  }

  const dayIndex = days.findIndex((d) => isoDate(d) === date);
  const dayLabel = DAY_LABEL[dayIndex] ?? "";
  const fullDayLabel = FULL_DAY_LABEL[dayIndex] ?? "";

  const modal = open && (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/45" onClick={() => setOpen(false)} />
      <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex justify-center pt-2 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-black/15" />
        </div>
        <div className="flex items-center justify-between border-b border-black/5 p-5 pb-3">
          <div>
            <p className="text-xs font-bold text-ink-soft">{fullDayLabel}</p>
            <h2 className="font-logo text-xl font-bold">¿Qué cenan?</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-black/5"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto p-5 pt-3">
          <div className="flex gap-1.5">
            {MEAL_TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setMealType(t.value);
                  setSelectedId(null);
                }}
                className={`flex-1 rounded-full px-2 py-1.5 text-xs font-bold ${mealType === t.value ? "bg-ink text-white" : "border-2 border-black/10 bg-white"}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Buscar en ${activeTab.label.toLowerCase()}…`}
            className="input w-full"
          />

          <div className="flex flex-wrap gap-1.5">
            {([
              ["todas", "Todas"],
              ["tengo", "Con lo que tengo"],
              ["rapidas", "Rápidas"],
              ["tastelists", "Tastelists"],
            ] as [Filter, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${filter === value ? "bg-ink text-white" : "border-2 border-black/10 bg-white"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1.5 divide-y divide-black/5">
            {filtered.length === 0 && (
              <p className="py-4 text-center text-sm text-ink-soft">No encontramos recetas con ese filtro.</p>
            )}
            {filtered.map((r) => {
              const complete = r.totalCount > 0 && r.haveCount === r.totalCount;
              const selected = selectedId === r.id;
              return (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className="flex w-full items-center gap-3 py-2.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{r.name}</div>
                    <div className="flex items-center gap-1.5 text-xs">
                      {r.prepMinutes != null && <span className="text-ink-soft">{r.prepMinutes} min ·</span>}
                      <span className={complete ? "badge-mint" : "badge-sun"}>
                        {complete ? "Tienes todo" : r.totalCount > 0 ? `Tienes ${r.haveCount} de ${r.totalCount}` : "Sin ingredientes"}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      selected ? "border-brand bg-brand" : "border-black/15 bg-white"
                    }`}
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-black/5 p-3">
          <div className="flex flex-wrap justify-center gap-1.5 pb-3">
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
          <button
            type="button"
            disabled={!selectedId || isPending}
            onClick={onConfirm}
            className="btn-primary w-full disabled:opacity-40"
          >
            {justAdded ? "✅ Agregada" : `Agregar a ${dayLabel} · ${activeTab.label}`}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-secondary">
        🤔 ¿Qué cenan?
      </button>
      {modal && createPortal(modal, document.body)}
    </>
  );
}
