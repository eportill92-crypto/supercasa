"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireScope, scopeFilter, scopeCreateData } from "@/lib/household-scope";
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

  const withCategory = rows.map((row) => {
    const product = byProductId.get(row.productId);
    return {
      ...row,
      brand: product?.brand ?? null,
      categoryName: product?.productCategory?.name ?? "Sin categoría",
      categoryEmoji: product?.productCategory?.emoji ?? "🏷️",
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

export async function listManualShoppingItems() {
  const scope = await requireScope();
  return prisma.shoppingListItem.findMany({
    where: { ...scopeFilter(scope), fulfilled: false },
    include: { product: true, user: { select: { name: true, email: true } } },
    orderBy: { addedAt: "asc" },
  });
}

export async function removeManualShoppingItem(formData: FormData) {
  const scope = await requireScope();
  const id = String(formData.get("id"));
  // Con hogar, cualquier miembro puede quitar lo que haya agregado cualquier otro — es una
  // lista compartida de verdad, no solo "lo mío visible para los demás".
  await prisma.shoppingListItem.deleteMany({ where: { id, ...scopeFilter(scope) } });
  revalidatePath("/lista-compra");
}
