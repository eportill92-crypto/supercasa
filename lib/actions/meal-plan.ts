"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { requireScope, scopeFilter, scopeCreateData } from "@/lib/household-scope";
import { addDays, type MealType } from "@/lib/date-utils";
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
