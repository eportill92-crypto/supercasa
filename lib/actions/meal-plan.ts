"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { requireScope, scopeFilter, scopeCreateData } from "@/lib/household-scope";
import { addDays, MEAL_TYPES, type MealType } from "@/lib/date-utils";
import { normalizeIngredientName } from "@/lib/ingredient-normalize";

export async function getWeekMealPlan(weekStart: Date) {
  const scope = await requireScope();
  const weekEnd = addDays(weekStart, 7);
  const entries = await prisma.mealPlanEntry.findMany({
    where: { ...scopeFilter(scope), date: { gte: weekStart, lt: weekEnd } },
    include: { recipe: true, user: { select: { name: true, email: true, profileColor: true } } },
  });
  return entries;
}

// Una comida (desayuno, comida, cena, snack) puede tener más de un platillo — por
// eso siempre se agrega como una entrada nueva, en vez de reemplazar lo que ya
// había en ese horario.
export async function addMeal(input: {
  date: string; // ISO date (yyyy-mm-dd)
  mealType: MealType;
  recipeId: string;
  servings: number;
}) {
  const scope = await requireScope();
  const date = new Date(`${input.date}T00:00:00.000Z`);

  await prisma.mealPlanEntry.create({
    data: { ...scopeCreateData(scope), date, mealType: input.mealType, recipeId: input.recipeId, servings: input.servings },
  });

  revalidatePath("/menu-semanal");
}

export async function updateMealEntry(input: { entryId: string; recipeId: string; servings: number }) {
  const scope = await requireScope();

  await prisma.mealPlanEntry.updateMany({
    where: { id: input.entryId, ...scopeFilter(scope) },
    data: { recipeId: input.recipeId, servings: input.servings },
  });

  revalidatePath("/menu-semanal");
}

export async function removeMeal(formData: FormData) {
  const scope = await requireScope();
  const id = String(formData.get("id"));
  // Con hogar, cualquier miembro puede quitar una comida que haya agregado otro.
  await prisma.mealPlanEntry.deleteMany({ where: { id, ...scopeFilter(scope) } });
  revalidatePath("/menu-semanal");
}

export type PrepareMealResult = { success: boolean; message: string };

// Marca una comida planeada como preparada y descuenta sus ingredientes del inventario,
// escalados según las porciones reales contra las porciones base de la receta. Los
// ingredientes se buscan por nombre en los productos del usuario (u hogar, si tiene).
export async function prepareMeal(entryId: string): Promise<PrepareMealResult> {
  try {
    const userId = await requireUserId();
    const scope = await requireScope();
    const entry = await prisma.mealPlanEntry.findFirst({
      where: { id: entryId, ...scopeFilter(scope) },
      include: { recipe: { include: { ingredients: true } } },
    });
    if (!entry) return { success: false, message: "Comida no encontrada" };
    if (entry.prepared) return { success: false, message: "Ya estaba marcada como preparada" };

    const scale = entry.servings / entry.recipe.servings;

    for (const ing of entry.recipe.ingredients) {
      const scaledQty = Math.round(ing.quantity * scale * 100) / 100;

      let product = await prisma.product.findFirst({ where: { ...scopeFilter(scope), name: ing.name } });
      if (!product) {
        product = await prisma.product.create({ data: { ...scopeCreateData(scope), name: ing.name, unit: ing.unit } });
      }

      const pantryItem = await prisma.pantryItem.findUnique({ where: { productId: product.id } });
      if (pantryItem) {
        await prisma.pantryItem.update({
          where: { productId: product.id },
          data: { quantity: Math.max(0, pantryItem.quantity - scaledQty) },
        });
      } else {
        await prisma.pantryItem.create({
          data: { userId, productId: product.id, quantity: 0, minThreshold: 0 },
        });
      }

      await prisma.usageEvent.create({
        data: {
          userId,
          productId: product.id,
          quantity: scaledQty,
          note: `Receta: ${entry.recipe.name}`,
        },
      });
    }

    await prisma.mealPlanEntry.update({
      where: { id: entryId },
      data: { prepared: true, preparedAt: new Date() },
    });
    await prisma.recipe.update({
      where: { id: entry.recipeId },
      data: { timesUsed: { increment: 1 } },
    });

    revalidatePath("/menu-semanal");
    revalidatePath("/inventario");
    revalidatePath("/lista-compra");
    revalidatePath("/recetas");
    revalidatePath("/");

    return { success: true, message: "Comida preparada. ✅" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { success: false, message: `Error inesperado: ${message}` };
  }
}

// Ingredientes que casi toda cocina ya tiene y que las recetas suelen dar por hecho — al
// terminar de planear la semana, se juntan los que de verdad se usan (con la cantidad total
// que hace falta) para preguntar "¿lo tienes o lo agregamos?" en vez de asumir que sí.
const PANTRY_STAPLES = [
  "aceite", "sal", "pimienta", "azúcar", "orégano", "comino", "laurel", "canela",
  "ajo", "cebolla", "vinagre", "mantequilla", "consomé", "caldo de pollo", "caldo de res",
  "mostaza", "mayonesa", "catsup", "harina", "polvo para hornear", "bicarbonato", "vainilla",
];

export type PantryBasicRow = { name: string; unit: string; quantity: number };

export async function getWeekPantryBasics(weekStart: Date): Promise<PantryBasicRow[]> {
  const scope = await requireScope();
  const weekEnd = addDays(weekStart, 7);
  const entries = await prisma.mealPlanEntry.findMany({
    where: { ...scopeFilter(scope), date: { gte: weekStart, lt: weekEnd }, prepared: false },
    include: { recipe: { include: { ingredients: true } } },
  });

  const byKey = new Map<string, { name: string; unit: string; quantity: number }>();
  for (const entry of entries) {
    const scale = entry.servings / entry.recipe.servings;
    for (const ing of entry.recipe.ingredients) {
      const lower = ing.name.toLowerCase();
      if (!PANTRY_STAPLES.some((s) => lower.includes(s))) continue;
      const key = normalizeIngredientName(ing.name);
      const prev = byKey.get(key);
      const qty = ing.quantity * scale;
      if (prev) prev.quantity += qty;
      else byKey.set(key, { name: ing.name, unit: ing.unit, quantity: qty });
    }
  }

  return Array.from(byKey.values()).map((v) => ({
    name: v.name,
    unit: v.unit,
    quantity: Math.round(v.quantity * 100) / 100,
  }));
}

// Nombres de ingredientes de la semana (sin filtrar a básicos de despensa) — para los chips
// "De tu semana" del buscador global, donde cualquier ingrediente de lo planeado es relevante,
// no solo los básicos que normalmente ya tienes en casa.
export async function getWeekIngredientNames(weekStart: Date, limit = 8): Promise<string[]> {
  const scope = await requireScope();
  const weekEnd = addDays(weekStart, 7);
  const entries = await prisma.mealPlanEntry.findMany({
    where: { ...scopeFilter(scope), date: { gte: weekStart, lt: weekEnd }, prepared: false },
    include: { recipe: { include: { ingredients: true } } },
  });

  const seen = new Map<string, string>();
  for (const entry of entries) {
    for (const ing of entry.recipe.ingredients) {
      const key = normalizeIngredientName(ing.name);
      if (!seen.has(key)) seen.set(key, ing.name);
    }
  }
  return Array.from(seen.values()).slice(0, limit);
}

// Mismo mapeo "nombre de categoría de receta" ↔ tipo de comida que usan WhatToEatModal y
// recetas/page.tsx (BAND_BY_CATEGORY) — es una convención de nombres, no un enum real, porque
// las categorías de receta las crea el usuario.
const MEALTYPE_TO_CATEGORY: Record<MealType, string> = {
  desayuno: "Desayunos",
  comida: "Comidas",
  cena: "Cenas",
  snack: "Snacks",
};

function dateKey(d: Date, mealType: string): string {
  return `${d.toISOString().slice(0, 10)}_${mealType}`;
}

// Llena los huecos de la semana (desayuno/comida/cena, sin tocar snacks — no todos los días
// llevan uno) con recetas recomendadas, evitando repetir una receta ya usada esta semana
// mientras el catálogo de esa categoría alcance para no repetir.
export async function suggestWeek(weekStartIso: string): Promise<{ added: number }> {
  const scope = await requireScope();
  const weekStart = new Date(`${weekStartIso}T00:00:00.000Z`);
  const weekEnd = addDays(weekStart, 7);

  const [existingEntries, recipes] = await Promise.all([
    prisma.mealPlanEntry.findMany({ where: { ...scopeFilter(scope), date: { gte: weekStart, lt: weekEnd } } }),
    prisma.recipe.findMany({ where: { OR: [{ userId: null }, scopeFilter(scope)] }, include: { recipeCategory: true } }),
  ]);

  const filledSlots = new Set(existingEntries.map((e) => dateKey(e.date, e.mealType)));
  const usedThisWeek = new Set(existingEntries.map((e) => e.recipeId));

  const byCategory = new Map<string, typeof recipes>();
  for (const r of recipes) {
    const catName = r.recipeCategory?.name;
    if (!catName) continue;
    if (!byCategory.has(catName)) byCategory.set(catName, []);
    byCategory.get(catName)!.push(r);
  }

  const toCreate: { date: Date; mealType: MealType; recipeId: string; servings: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const day = addDays(weekStart, i);
    for (const mealType of MEAL_TYPES) {
      if (mealType === "snack") continue;
      const key = dateKey(day, mealType);
      if (filledSlots.has(key)) continue;
      const pool = byCategory.get(MEALTYPE_TO_CATEGORY[mealType]) ?? [];
      if (pool.length === 0) continue;

      const unused = pool.filter((r) => !usedThisWeek.has(r.id));
      const candidates = unused.length > 0 ? unused : pool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];

      usedThisWeek.add(chosen.id);
      filledSlots.add(key);
      toCreate.push({ date: day, mealType, recipeId: chosen.id, servings: chosen.servings });
    }
  }

  if (toCreate.length > 0) {
    await prisma.mealPlanEntry.createMany({
      data: toCreate.map((e) => ({ ...scopeCreateData(scope), ...e })),
    });
  }

  revalidatePath("/menu-semanal");
  revalidatePath("/lista-compra");
  revalidatePath("/");
  return { added: toCreate.length };
}

// Copia lo planeado la semana pasada a la semana en pantalla, día por día (lunes pasado ->
// este lunes, etc.) — solo en los huecos que sigan vacíos, para no duplicar lo que ya
// planeaste distinto esta semana.
export async function repeatLastWeek(weekStartIso: string): Promise<{ added: number }> {
  const scope = await requireScope();
  const weekStart = new Date(`${weekStartIso}T00:00:00.000Z`);
  const weekEnd = addDays(weekStart, 7);
  const prevWeekStart = addDays(weekStart, -7);

  const [existingEntries, prevEntries] = await Promise.all([
    prisma.mealPlanEntry.findMany({ where: { ...scopeFilter(scope), date: { gte: weekStart, lt: weekEnd } } }),
    prisma.mealPlanEntry.findMany({ where: { ...scopeFilter(scope), date: { gte: prevWeekStart, lt: weekStart } } }),
  ]);

  const filledSlots = new Set(existingEntries.map((e) => dateKey(e.date, e.mealType)));

  const toCreate = prevEntries
    .map((e) => {
      const dayOffset = Math.round((e.date.getTime() - prevWeekStart.getTime()) / (24 * 60 * 60 * 1000));
      return { date: addDays(weekStart, dayOffset), mealType: e.mealType as MealType, recipeId: e.recipeId, servings: e.servings };
    })
    .filter((e) => !filledSlots.has(dateKey(e.date, e.mealType)));

  if (toCreate.length > 0) {
    await prisma.mealPlanEntry.createMany({
      data: toCreate.map((e) => ({ ...scopeCreateData(scope), ...e })),
    });
  }

  revalidatePath("/menu-semanal");
  revalidatePath("/lista-compra");
  revalidatePath("/");
  return { added: toCreate.length };
}

// El usuario dice "no lo tengo" para un básico de despensa sugerido -> se agrega a Mi lista
// igual que cualquier producto agregado a mano.
export async function confirmPantryBasic(formData: FormData) {
  const scope = await requireScope();
  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "pza").trim() || "pza";
  const quantity = Number(formData.get("quantity") ?? 1);
  if (!name) return;

  let product = await prisma.product.findFirst({ where: { ...scopeFilter(scope), name } });
  if (!product) {
    product = await prisma.product.create({ data: { ...scopeCreateData(scope), name, unit } });
  }
  await prisma.shoppingListItem.create({ data: { ...scopeCreateData(scope), productId: product.id, quantity } });
  revalidatePath("/lista-compra");
  revalidatePath("/menu-semanal");
}
