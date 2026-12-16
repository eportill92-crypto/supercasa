"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireScope, scopeFilter, scopeCreateData, isHouseholdOrderAdmin } from "@/lib/household-scope";
import { computeShoppingListForScope, type ShoppingListRow } from "@/lib/shopping-list-core";

export type { ShoppingListRow };

// Arma la lista con lo agregado a mano, los ingredientes de tu semana planeada y lo que
// pediste la última vez — ver computeShoppingListForScope para el detalle. Si tienes cuenta
// familiar, es la lista de todo el hogar, no solo la tuya.
export async function computeShoppingList(): Promise<ShoppingListRow[]> {
  const scope = await requireScope();
  return computeShoppingListForScope(scope);
}

export async function addManualShoppingItem(formData: FormData) {
  const scope = await requireScope();
  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "pza").trim() || "pza";
  const quantity = Number(formData.get("quantity") ?? 1);
  const productCategoryId = String(formData.get("productCategoryId") ?? "").trim() || null;
  const brand = String(formData.get("brand") ?? "").trim() || null;

  if (!name) throw new Error("El nombre del producto es obligatorio");

  // Busca el producto por nombre dentro del mismo alcance (hogar u, si no hay, el propio) antes
  // de crear uno nuevo — así toda la familia reutiliza el mismo producto en vez de duplicarlo.
  let product = await prisma.product.findFirst({ where: { ...scopeFilter(scope), name } });
  if (product) {
    product = await prisma.product.update({
      where: { id: product.id },
      data: {
        ...(productCategoryId ? { productCategoryId } : {}),
        ...(brand ? { brand } : {}),
      },
    });
  } else {
    product = await prisma.product.create({
      data: { ...scopeCreateData(scope), name, unit, productCategoryId, brand },
    });
  }

  await prisma.shoppingListItem.create({
    data: { ...scopeCreateData(scope), productId: product.id, quantity },
  });

  revalidatePath("/lista-compra");
  revalidatePath("/pedir-super");
  revalidatePath("/");
}

export type ShoppingListRowWithCategory = ShoppingListRow & {
  brand: string | null;
  categoryName: string;
  categoryEmoji: string;
  addedByName: string | null;
  addedByEmail: string | null;
  addedByProfileColor: string | null;
};

// La lista calculada, con la categoría de cada producto pegada y ordenada por categoría —
// así "Mi lista" y "Pedir el súper" la pueden mostrar agrupada sin volver a consultar la BD.
export async function computeShoppingListWithCategory(): Promise<ShoppingListRowWithCategory[]> {
  const scope = await requireScope();
  const [rows, products] = await Promise.all([
    computeShoppingListForScope(scope),
    prisma.product.findMany({ where: scopeFilter(scope), include: { productCategory: true } }),
  ]);

  const byProductId = new Map(products.map((p) => [p.id, p]));

  // Solo lo agregado a mano tiene un único autor claro (plan semanal/repetir pedido anterior
  // pueden venir de varias comidas o de un pedido pasado, sin una sola persona a quién atribuir).
  const authorIds = [...new Set(rows.map((r) => r.addedByUserId).filter((id): id is string => !!id))];
  const authors = authorIds.length
    ? await prisma.user.findMany({
        where: { id: { in: authorIds } },
        select: { id: true, name: true, email: true, profileColor: true },
      })
    : [];
  const authorById = new Map(authors.map((a) => [a.id, a]));

  const withCategory = rows.map((row) => {
    const product = byProductId.get(row.productId);
    const author = row.addedByUserId ? authorById.get(row.addedByUserId) : undefined;
    return {
      ...row,
      brand: product?.brand ?? null,
      categoryName: product?.productCategory?.name ?? "Sin categoría",
      categoryEmoji: product?.productCategory?.emoji ?? "🏷️",
      addedByName: author?.name ?? null,
      addedByEmail: author?.email ?? null,
      addedByProfileColor: author?.profileColor ?? null,
    };
  });

  withCategory.sort((a, b) => a.categoryName.localeCompare(b.categoryName) || a.name.localeCompare(b.name));
  return withCategory;
}

// Igual que addManualShoppingItem pero para un producto que ya existe (se conoce su id) —
// lo usa "Pedir el súper" al agregar desde una categoría ya expandida, para no re-crear el
// producto por nombre.
export async function addExistingProductToList(formData: FormData) {
  const scope = await requireScope();
  const productId = String(formData.get("productId") ?? "");
  const quantity = Number(formData.get("quantity") ?? 1);
  if (!productId || quantity <= 0) return;

  const product = await prisma.product.findFirst({ where: { id: productId, ...scopeFilter(scope) } });
  if (!product) throw new Error("Producto no encontrado");

  await prisma.shoppingListItem.create({ data: { ...scopeCreateData(scope), productId, quantity } });

  revalidatePath("/lista-compra");
  revalidatePath("/pedir-super");
  revalidatePath("/");
}

// Cada producto agregado a mano es su propia fila, con su propio autor — si dos integrantes
// de la familia agregan "Leche" por su cuenta, aquí quedan dos filas en vez de sumarse solas
// (a lo mejor fue a propósito, cada quien quería la suya). isDuplicate avisa de esto en la
// pantalla para que el admin decida: dejarlas, quitar una a mano, o combinarlas (ver
// mergeDuplicateShoppingItems).
export async function listManualShoppingItems() {
  const scope = await requireScope();
  const items = await prisma.shoppingListItem.findMany({
    where: { ...scopeFilter(scope), fulfilled: false },
    include: { product: true, user: { select: { name: true, email: true, profileColor: true } } },
    orderBy: { addedAt: "asc" },
  });

  const countByProduct = new Map<string, number>();
  for (const item of items) countByProduct.set(item.productId, (countByProduct.get(item.productId) ?? 0) + 1);

  return items.map((item) => ({ ...item, isDuplicate: (countByProduct.get(item.productId) ?? 0) > 1 }));
}

export async function removeManualShoppingItem(formData: FormData) {
  const scope = await requireScope();
  const id = String(formData.get("id"));
  // Con hogar, cualquier miembro puede quitar lo que haya agregado cualquier otro — es una
  // lista compartida de verdad, no solo "lo mío visible para los demás".
  await prisma.shoppingListItem.deleteMany({ where: { id, ...scopeFilter(scope) } });
  revalidatePath("/lista-compra");
}

// Combina en una sola fila todo lo que se agregó por separado del mismo producto (suma las
// cantidades). Sin cuenta familiar, cualquiera combina lo suyo; con cuenta familiar, solo el
// admin — para que la decisión de "sí era sin querer, júntalos" no la tome cualquiera.
export async function mergeDuplicateShoppingItems(productId: string) {
  const scope = await requireScope();
  if (!(await isHouseholdOrderAdmin(scope))) {
    throw new Error("Solo quien creó la cuenta familiar puede combinar productos duplicados");
  }

  const items = await prisma.shoppingListItem.findMany({
    where: { ...scopeFilter(scope), productId, fulfilled: false },
    orderBy: { addedAt: "asc" },
  });
  if (items.length < 2) return;

  const [first, ...rest] = items;
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  await prisma.$transaction([
    prisma.shoppingListItem.update({ where: { id: first.id }, data: { quantity: totalQty } }),
    prisma.shoppingListItem.deleteMany({ where: { id: { in: rest.map((i) => i.id) } } }),
  ]);

  revalidatePath("/lista-compra");
}

export type ShoppingListMemberSummary = {
  members: { userId: string; name: string | null; email: string; profileColor: string; manualCount: number }[];
  automaticCount: number;
};

// "Resumen por integrante": cuántos productos agregó cada quien a mano, más un conteo de lo
// que se agregó solo (plan semanal / repetir pedido anterior, que no tienen un único autor
// claro). Sin precio todavía — La Comer lo confirma hasta que se hace el pedido de verdad.
export async function getShoppingListMemberSummary(): Promise<ShoppingListMemberSummary> {
  const scope = await requireScope();
  const [manualItems, rows] = await Promise.all([
    prisma.shoppingListItem.findMany({
      where: { ...scopeFilter(scope), fulfilled: false },
      include: { user: { select: { id: true, name: true, email: true, profileColor: true } } },
    }),
    computeShoppingListForScope(scope),
  ]);

  const byUser = new Map<
    string,
    { userId: string; name: string | null; email: string; profileColor: string; manualCount: number }
  >();
  for (const item of manualItems) {
    const existing = byUser.get(item.userId);
    if (existing) existing.manualCount += 1;
    else
      byUser.set(item.userId, {
        userId: item.userId,
        name: item.user.name,
        email: item.user.email,
        profileColor: item.user.profileColor,
        manualCount: 1,
      });
  }

  const automaticCount = rows.filter((r) => r.reason !== "agregado_manual").length;
  return { members: Array.from(byUser.values()), automaticCount };
}

export type FrequentProductRow = { productId: string; name: string; brand: string | null; unit: string; timesOrdered: number };

// Productos que más se repiten en pedidos pasados (Order/OrderItem), para "Lo pides seguido"
// en Pedir el súper — excluye lo que ya está en la lista actual, para no sugerir lo obvio.
export async function getFrequentlyOrderedProducts(limit = 8): Promise<FrequentProductRow[]> {
  const scope = await requireScope();
  const orderFilter = scope.householdId ? { user: { householdId: scope.householdId } } : { userId: scope.userId };

  const [grouped, currentList] = await Promise.all([
    prisma.orderItem.groupBy({
      by: ["productId"],
      where: { order: orderFilter },
      _count: { _all: true },
    }),
    prisma.shoppingListItem.findMany({ where: { ...scopeFilter(scope), fulfilled: false }, select: { productId: true } }),
  ]);

  const onListAlready = new Set(currentList.map((i) => i.productId));
  const ranked = grouped
    .filter((g) => !onListAlready.has(g.productId))
    .sort((a, b) => b._count._all - a._count._all)
    .slice(0, limit);

  if (ranked.length === 0) return [];
  const products = await prisma.product.findMany({ where: { id: { in: ranked.map((r) => r.productId) } } });
  const productById = new Map(products.map((p) => [p.id, p]));

  return ranked
    .map((r) => {
      const p = productById.get(r.productId);
      if (!p) return null;
      return { productId: r.productId, name: p.name, brand: p.brand, unit: p.unit, timesOrdered: r._count._all };
    })
    .filter((r): r is FrequentProductRow => r !== null);
}
