import { prisma } from "@/lib/prisma";
import { getMonday, addDays } from "@/lib/date-utils";
import { normalizeIngredientName } from "@/lib/ingredient-normalize";
import type { Scope } from "@/lib/household-scope";
import { scopeFilter } from "@/lib/household-scope";

export type ShoppingListRow = {
  productId: string;
  name: string;
  unit: string;
  suggestedQty: number;
  reason: "agregado_manual" | "plan_semana" | "pedido_anterior";
  manualItemId?: string;
  addedByUserId?: string;
};

// La lista se arma sola con tres fuentes (no con inventario/despensa, muy difícil de mantener
// al día): lo agregado a mano, los ingredientes de lo que planeaste cocinar esta semana (y
// todavía no preparas), y lo que pediste la última vez por si quieres repetirlo.
// `filter` es `{ userId }` (cuenta independiente) o `{ householdId }` (cuenta familiar: ve lo
// de todo el hogar, no solo lo propio).
async function computeShoppingList(
  filter: { userId: string } | { householdId: string },
  createScope: Scope,
): Promise<ShoppingListRow[]> {
  const weekStart = getMonday(new Date());
  const weekEnd = addDays(weekStart, 7);

  const [manualItems, plannedEntries, lastOrder] = await Promise.all([
    prisma.shoppingListItem.findMany({
      where: { ...filter, fulfilled: false },
      include: { product: true },
      orderBy: { addedAt: "asc" },
    }),
    prisma.mealPlanEntry.findMany({
      where: { ...filter, date: { gte: weekStart, lt: weekEnd }, prepared: false },
      include: { recipe: { include: { ingredients: true } } },
    }),
    "householdId" in filter
      ? prisma.order.findFirst({
          where: { user: { householdId: filter.householdId } },
          include: { items: { include: { product: true } } },
          orderBy: { placedAt: "desc" },
        })
      : prisma.order.findFirst({
          where: filter,
          include: { items: { include: { product: true } } },
          orderBy: { placedAt: "desc" },
        }),
  ]);

  const rows: ShoppingListRow[] = [];
  const rowByProductId = new Map<string, ShoppingListRow>();

  function upsertRow(row: ShoppingListRow) {
    const existing = rowByProductId.get(row.productId);
    if (existing) {
      existing.suggestedQty = Math.max(existing.suggestedQty, row.suggestedQty);
      if (row.manualItemId) existing.manualItemId = row.manualItemId;
      return;
    }
    rowByProductId.set(row.productId, row);
    rows.push(row);
  }

  for (const manual of manualItems) {
    upsertRow({
      productId: manual.productId,
      name: manual.product.name,
      unit: manual.product.unit,
      suggestedQty: manual.quantity,
      reason: "agregado_manual",
      manualItemId: manual.id,
      addedByUserId: manual.userId,
    });
  }

  // Ingredientes de las comidas planeadas esta semana que aún no se preparan, sumados por
  // nombre normalizado (una receta puede repetirse en varios días, y "cubos de aguacate" /
  // "aguacate picado" / "aguacate" deben sumarse en vez de duplicarse — ver
  // lib/ingredient-normalize.ts) y escalados según las porciones reales.
  const neededByKey = new Map<string, { name: string; unit: string; quantity: number }>();
  for (const entry of plannedEntries) {
    const scale = entry.servings / entry.recipe.servings;
    for (const ing of entry.recipe.ingredients) {
      const key = normalizeIngredientName(ing.name);
      const prev = neededByKey.get(key);
      const qty = ing.quantity * scale;
      // El nombre que se muestra/guarda es el primero que se vio para esa clave normalizada
      // (más corto o no, pero consistente entre corridas mientras no cambien las recetas).
      if (prev) prev.quantity += qty;
      else neededByKey.set(key, { name: ing.name, unit: ing.unit, quantity: qty });
    }
  }

  for (const { name, unit, quantity } of neededByKey.values()) {
    let product = await prisma.product.findFirst({ where: { ...filter, name } });
    if (!product) {
      product = await prisma.product.create({ data: { ...createScope, name, unit } });
    }
    upsertRow({
      productId: product.id,
      name: product.name,
      unit: product.unit,
      suggestedQty: Math.round(quantity * 100) / 100,
      reason: "plan_semana",
    });
  }

  if (lastOrder) {
    for (const item of lastOrder.items) {
      upsertRow({
        productId: item.productId,
        name: item.product.name,
        unit: item.product.unit,
        suggestedQty: item.quantity,
        reason: "pedido_anterior",
      });
    }
  }

  return rows;
}

// Para el robot de GitHub Actions (corre fuera de una sesión HTTP, con el userId explícito de
// la cuenta que tiene la automatización activa). Si esa cuenta es el admin de una familia, usa
// la lista de todo el hogar (igual que vería en la app) — nunca la de un miembro que no sea el
// admin, porque las credenciales de La Comer que se usan para pedir son las del admin.
export async function computeShoppingListForUser(userId: string): Promise<ShoppingListRow[]> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  const scope: Scope = { userId, householdId: user.householdId };
  return computeShoppingList(scopeFilter(scope), scope);
}

// Para la app (Server Actions): usa el alcance ya resuelto del usuario en sesión — su hogar si
// tiene cuenta familiar, o solo lo suyo si no.
export async function computeShoppingListForScope(scope: Scope): Promise<ShoppingListRow[]> {
  return computeShoppingList(scopeFilter(scope), scope);
}
