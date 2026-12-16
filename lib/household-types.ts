// Separado de lib/actions/household.ts porque ese archivo es "use server": solo puede exportar
// funciones async, y estos son una constante y una función sync que varios client components
// también necesitan importar directamente.
export const HOUSEHOLD_TYPES = ["familia", "roommies", "pareja", "otro"] as const;
export type HouseholdType = (typeof HOUSEHOLD_TYPES)[number];
export function isHouseholdType(value: string): value is HouseholdType {
  return (HOUSEHOLD_TYPES as readonly string[]).includes(value);
}
