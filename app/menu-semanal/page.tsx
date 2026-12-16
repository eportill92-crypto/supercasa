export const dynamic = "force-dynamic";

import Link from "next/link";
import { getWeekMealPlan, getWeekPantryBasics } from "@/lib/actions/meal-plan";
import { getMonday, addDays, today, MEAL_TYPES } from "@/lib/date-utils";
import { listAllRecipes, getRecipeRecommendations } from "@/lib/actions/recipes";
import { listRecipeCategories } from "@/lib/actions/categories";
import { getHousehold } from "@/lib/actions/household";
import { getFollowedTastelistRecipeIds } from "@/lib/actions/tastelists";
import MealPlanGrid from "@/components/MealPlanGrid";
import DayMealPlan from "@/components/DayMealPlan";
import PantryBasicsChecklist from "@/components/PantryBasicsChecklist";
import WhatToEatModal from "@/components/WhatToEatModal";
import WeekSmartActions from "@/components/WeekSmartActions";

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

const DAY_LABELS = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];

export default async function MenuSemanalPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; view?: string; day?: string }>;
}) {
  const params = await searchParams;
  const baseDate = params.week ? new Date(`${params.week}T00:00:00.000Z`) : new Date();
  const weekStart = getMonday(baseDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEnd = addDays(weekStart, 6);
  const view = params.view === "dia" ? "dia" : "semana";
  // Sin ?day= (al entrar normal), mostramos hoy si la semana en pantalla es la actual —
  // antes siempre caía en lunes, aunque fuera miércoles. Si navegaste a otra semana (Anterior/
  // Siguiente) sin elegir día, hoy no cae ahí, así que se queda en el primer día de esa semana.
  const todayDate = today();
  const isCurrentWeek = isoDate(todayDate) >= isoDate(weekStart) && isoDate(todayDate) <= isoDate(weekEnd);
  const selectedDay = params.day
    ? new Date(`${params.day}T00:00:00.000Z`)
    : isCurrentWeek
      ? todayDate
      : weekDays[0];

  const [entries, recipes, recipeCategories, pantryBasics, household, recommendations, followedRecipeIds] = await Promise.all([
    getWeekMealPlan(weekStart),
    listAllRecipes(),
    listRecipeCategories(),
    getWeekPantryBasics(weekStart),
    getHousehold(),
    getRecipeRecommendations(),
    getFollowedTastelistRecipeIds(),
  ]);
  const showAttribution = !!household;

  const prevWeek = isoDate(addDays(weekStart, -7));
  const nextWeek = isoDate(addDays(weekStart, 7));
  const pickerRecipes = recipes.map((r) => ({
    id: r.id,
    name: r.name,
    servings: r.servings,
    categoryId: r.recipeCategoryId,
    categoryName: r.recipeCategory?.name ?? null,
    categoryEmoji: r.recipeCategory?.emoji ?? null,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-logo text-3xl font-bold">{view === "semana" ? "Mi semana" : "Planea tu semana"}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Asigna una receta a cada comida y márcala como preparada cuando la cocines.
          </p>
        </div>
        <div className="flex shrink-0 rounded-full bg-black/5 p-1 text-xs font-bold">
          <Link
            href={`/menu-semanal?week=${isoDate(weekStart)}&view=dia&day=${isoDate(selectedDay)}`}
            className={`rounded-full px-3 py-1.5 ${view === "dia" ? "bg-white shadow-sm" : "text-ink-soft"}`}
          >
            Por día
          </Link>
          <Link
            href={`/menu-semanal?week=${isoDate(weekStart)}&view=semana`}
            className={`rounded-full px-3 py-1.5 ${view === "semana" ? "bg-white shadow-sm" : "text-ink-soft"}`}
          >
            Semana
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <WhatToEatModal recipes={recommendations} followedRecipeIds={followedRecipeIds} />
        <WeekSmartActions weekStartIso={isoDate(weekStart)} />
      </div>

      <div className="card flex items-center justify-between !py-3 text-sm">
        <Link href={`/menu-semanal?week=${prevWeek}&view=${view}`} className="btn-ghost !px-3">
          ← Anterior
        </Link>
        <span className="font-bold text-brand-text">
          {weekStart.toLocaleDateString("es-MX", { day: "numeric", month: "short" })} –{" "}
          {weekEnd.toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
        </span>
        <Link href={`/menu-semanal?week=${nextWeek}&view=${view}`} className="btn-ghost !px-3">
          Siguiente →
        </Link>
      </div>

      {recipes.length === 0 ? (
        <p className="text-sm text-ink-soft">
          Aún no hay recetas. Agrega una en{" "}
          <Link href="/recetas" className="font-bold text-brand underline">
            Recetario
          </Link>
          .
        </p>
      ) : view === "dia" ? (
        <>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {weekDays.map((d, i) => {
              const active = isoDate(d) === isoDate(selectedDay);
              return (
                <Link
                  key={i}
                  href={`/menu-semanal?week=${isoDate(weekStart)}&view=dia&day=${isoDate(d)}`}
                  className={`flex w-12 shrink-0 flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-xs font-bold ${
                    active ? "bg-ink text-white" : "border-2 border-black/10 bg-white text-ink"
                  }`}
                >
                  <span>{DAY_LABELS[i]}</span>
                  <span className="text-sm">{d.getUTCDate()}</span>
                </Link>
              );
            })}
          </div>
          <DayMealPlan
            day={selectedDay}
            entries={entries}
            recipes={pickerRecipes}
            categories={recipeCategories}
            mealTypes={MEAL_TYPES}
            showAttribution={showAttribution}
          />
        </>
      ) : (
        <MealPlanGrid
          weekDays={weekDays}
          entries={entries}
          recipes={pickerRecipes}
          categories={recipeCategories}
          mealTypes={MEAL_TYPES}
          showAttribution={showAttribution}
        />
      )}

      <PantryBasicsChecklist rows={pantryBasics} />

      <Link href="/lista-compra" className="flex items-center gap-3 rounded-3xl bg-ink p-4 text-white">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">🧾</span>
        <div className="flex-1">
          <div className="font-logo font-bold">Ver lista hasta ahora</div>
          <div className="text-xs opacity-80">Ahí agregas higiene, limpieza y lo que no es comida.</div>
        </div>
        <span aria-hidden>→</span>
      </Link>
    </div>
  );
}
