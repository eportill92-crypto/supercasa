"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { requireScope, scopeFilter, scopeCreateData } from "@/lib/household-scope";

export type RecurrenceReminder = {
  productId: string;
  name: string;
  unit: string;
  daysSinceLast: number;
  avgIntervalDays: number;
};

// "Recordatorios por recurrencia": detecta productos que se piden cada cierto tiempo más o
// menos regular (papel higiénico, pasta de dientes...) a partir del historial real de pedidos,
// y avisa cuando ya se pasó (o está por cumplirse) el intervalo promedio desde la última vez.
// Necesita al menos 3 pedidos del mismo producto para estimar un patrón — con menos, cualquier
// intervalo es ruido, no una recurrencia real.
export async function getRecurrenceReminders(): Promise<RecurrenceReminder[]> {
  const userId = await requireUserId();

  const items = await prisma.orderItem.findMany({
    where: { order: { userId } },
    select: {
      productId: true,
      product: { select: { name: true, unit: true } },
      order: { select: { placedAt: true } },
    },
    orderBy: { order: { placedAt: "asc" } },
  });

  const byProduct = new Map<string, { name: string; unit: string; dates: Date[] }>();
  for (const item of items) {
    const entry = byProduct.get(item.productId) ?? { name: item.product.name, unit: item.product.unit, dates: [] };
    entry.dates.push(item.order.placedAt);
    byProduct.set(item.productId, entry);
  }

  const now = Date.now();
  const DAY = 86_400_000;
  const reminders: RecurrenceReminder[] = [];

  for (const [productId, { name, unit, dates }] of byProduct) {
    if (dates.length < 3) continue;

    const gaps: number[] = [];
    for (let i = 1; i < dates.length; i++) {
      gaps.push((dates[i].getTime() - dates[i - 1].getTime()) / DAY);
    }
    const avgIntervalDays = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    if (avgIntervalDays < 3) continue; // demasiado seguido para ser un recordatorio útil

    const last = dates[dates.length - 1];
    const daysSinceLast = (now - last.getTime()) / DAY;

    // Avisa un poco antes de que se cumpla el intervalo promedio (85%), no justo al filo.
    if (daysSinceLast >= avgIntervalDays * 0.85) {
      reminders.push({
        productId,
        name,
        unit,
        daysSinceLast: Math.round(daysSinceLast),
        avgIntervalDays: Math.round(avgIntervalDays),
      });
    }
  }

  // Primero los que están "más vencidos" relativo a su propio ritmo.
  reminders.sort((a, b) => b.daysSinceLast / b.avgIntervalDays - a.daysSinceLast / a.avgIntervalDays);
  return reminders;
}

export async function addRecurrenceReminderToList(formData: FormData) {
  const scope = await requireScope();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;

  const product = await prisma.product.findFirst({ where: { id: productId, ...scopeFilter(scope) } });
  if (!product) return;

  await prisma.shoppingListItem.create({ data: { ...scopeCreateData(scope), productId, quantity: 1 } });
  revalidatePath("/lista-compra");
  revalidatePath("/");
}
