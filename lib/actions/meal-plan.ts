"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { addDays, type MealType } from "@/lib/date-utils";
import { normalizeIngredientName } from "@/lib/ingredient-normalize";

export async function getWeekMealPlan(weekStart: Date) {
  const userId = await requireUserId();
  const weekEnd = addDays(weekStart, 7);
  const entries = await prisma.mealPlanEntry.findMany({
    where: { userId, date: { gte: weekStart, lt: weekEnd } },
    include: { recipe: true },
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
  const userId = await requireUserId();
  const date = new Date(`${input.date}T00:00:00.000Z`);

  await prisma.mealPlanEntry.create({
    data: { userId, date, mealType: input.mealType, recipeId: input.recipeId, servings: input.servings },
  });

  revalidatePath("/menu-semanal");
}

export async function updateMealEntry(input: { entryId: string; recipeId: string; servings: number }) {
  const userId = await requireUserId();

  await prisma.mealPlanEntry.updateMany({
    where: { id: input.entryId, userId },
    data: { recipeId: input.recipeId, servings: input.servings },
  });

  revalidatePath("/menu-semanal");
}

export async function removeMeal(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id"));
  await prisma.mealPlanEntry.deleteMany({ where: { id, userId } });
  revalidatePath("/menu-semanal");
}

export type PrepareMealResult = { success: boolean; message: string };

// Marca una comida planeada como preparada y descuenta sus ingredientes del inventario,
// escalados según las porciones reales contra las porciones base de la receta. Los
// ingredientes se buscan por nombre en los productos del usuario (se crean si no existían).
export async function prepareMeal(entryId: string): Promise<PrepareMealResult> {
  try {
    const userId = await requireUserId();
    const entry = await prisma.mealPlanEntry.findFirst({
      where: { id: entryId, userId },
      include: { recipe: { include: { ingredients: true } } },
    });
    if (!entry) return { success: false, message: "Comida no encontrada" };
    if (entry.prepared) return { success: false, message: "Ya estaba marcada como preparada" };

    const scale = entry.servings / entry.recipe.servings;

    for (const ing of entry.recipe.ingredients) {
      const scaledQty = Math.round(ing.quantity * scale * 100) / 100;

      const product = await prisma.product.upsert({
        where: { userId_name: { userId, name: ing.name } },
        update: {},
        create: { userId, name: ing.name, unit: ing.unit },
      });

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
  const userId = await requireUserId();
  const weekEnd = addDays(weekStart, 7);
  const entries = await prisma.mealPlanEntry.findMany({
    where: { userId, date: { gte: weekStart, lt: weekEnd }, prepared: false },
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
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "pza").trim() || "pza";
  const quantity = Number(formData.get("quantity") ?? 1);
  if (!name) return;

  const product = await prisma.product.upsert({
    where: { userId_name: { userId, name } },
    update: {},
    create: { userId, name, unit },
  });
  await prisma.shoppingListItem.create({ data: { userId, productId: product.id, quantity } });
  revalidatePath("/lista-compra");
  revalidatePath("/menu-semanal");
}
