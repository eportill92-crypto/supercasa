export const MEAL_TYPES = ["desayuno", "comida", "cena", "snack"] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export function getMonday(date: Date): Date {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

// "Hoy" normalizado a medianoche UTC, para comparar contra fechas de días (que también viven
// en UTC, ver getMonday/addDays) sin que la hora del día estorbe la comparación.
export function today(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
