import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export type Scope = { userId: string; householdId: string | null };

// Resuelve el alcance del usuario actual: su propio id siempre (para atribución — "quién lo
// agregó"), y el id de su hogar si tiene cuenta familiar. householdId null = cuenta
// independiente, se comporta exactamente igual que antes de que existiera esto.
export async function requireScope(): Promise<Scope> {
  const userId = await requireUserId();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  return { userId, householdId: user.householdId };
}

// Filtro para listar/leer recursos compartibles (Product, categorías, Recipe propia,
// ShoppingListItem, MealPlanEntry): con hogar, ve lo de todo el hogar; sin hogar, solo lo
// propio, igual que siempre.
export function scopeFilter({ userId, householdId }: Scope): { householdId: string } | { userId: string } {
  return householdId ? { householdId } : { userId };
}

// Para crear filas en esos mismos modelos: siempre guarda quién la creó (userId, atribución)
// y, si hay hogar, también householdId para que el resto del hogar la vea.
export function scopeCreateData({ userId, householdId }: Scope): { userId: string; householdId: string | null } {
  return { userId, householdId };
}

// ¿Puede este usuario confirmar el pedido / combinar duplicados / administrar el hogar? Sin
// cuenta familiar, siempre sí (es lo suyo). Con cuenta familiar depende del tipo de hogar
// (Household.type): en "familia" solo quien la creó — el "admin" (ver Household.createdBy) —
// porque suele haber un responsable claro del gasto. En "roommies" / "pareja" / "otro" no hay
// ese rol implícito, así que cualquier integrante puede confirmar lo suyo.
export async function isHouseholdOrderAdmin(scope: Scope): Promise<boolean> {
  if (!scope.householdId) return true;
  const household = await prisma.household.findUniqueOrThrow({
    where: { id: scope.householdId },
    select: { createdBy: true, type: true },
  });
  if (household.type !== "familia") return true;
  return household.createdBy === scope.userId;
}
