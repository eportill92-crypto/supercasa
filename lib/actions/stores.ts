"use server";

import { prisma } from "@/lib/prisma";
import { requireScope, scopeFilter } from "@/lib/household-scope";

export async function listStores() {
  return prisma.store.findMany({ orderBy: { sortOrder: "asc" } });
}

// "La app aprende de esto" (multi-súper): si un producto no tiene tienda asignada, sugiere la
// tienda donde más veces se ha comprado antes algo con ese nombre — nunca la asigna sola, solo
// la propone para que el usuario la confirme.
export async function suggestStoreForProduct(productName: string): Promise<string | null> {
  const scope = await requireScope();
  const items = await prisma.orderItem.findMany({
    where: { product: { ...scopeFilter(scope), name: productName }, order: { storeId: { not: null } } },
    select: { order: { select: { storeId: true } } },
  });
  if (items.length === 0) return null;

  const counts = new Map<string, number>();
  for (const item of items) {
    const storeId = item.order.storeId;
    if (!storeId) continue;
    counts.set(storeId, (counts.get(storeId) ?? 0) + 1);
  }

  let best: string | null = null;
  let bestCount = 0;
  for (const [storeId, count] of counts) {
    if (count > bestCount) {
      best = storeId;
      bestCount = count;
    }
  }
  return best;
}
