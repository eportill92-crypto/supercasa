// Portadas de Tastelist: sin subida de imágenes todavía, se generan con un color del manual
// de marca + un emoji — nunca un color inventado a mano. Mismos tonos que ya usan las demás
// "bandas" de color de la app (ver app/globals.css y MEAL_BAND en components/DayMealPlan.tsx).
export const TASTELIST_COVER_COLORS = {
  brand: "#5b2366",
  mint: "#8a4fe8",
  berry: "#7a1f10",
  sun: "#6e1f45",
  grape: "#2a1422",
} as const;

export type TastelistCoverColor = keyof typeof TASTELIST_COVER_COLORS;

export const TASTELIST_COVER_COLOR_NAMES = Object.keys(TASTELIST_COVER_COLORS) as TastelistCoverColor[];

export function isTastelistCoverColor(value: string): value is TastelistCoverColor {
  return value in TASTELIST_COVER_COLORS;
}

export function randomTastelistCoverColor(): TastelistCoverColor {
  return TASTELIST_COVER_COLOR_NAMES[Math.floor(Math.random() * TASTELIST_COVER_COLOR_NAMES.length)];
}
