// Catálogo compartido de tags: un usuario elige los suyos en /mi-perfil, y una receta puede
// opcionalmente llevar algunos de estos mismos para que getRecipeRecommendations() pueda hacer
// match real entre "lo que te define" y "lo que vas a cocinar". Los tags propios (texto libre)
// NO viven aquí — son solo descriptivos, no afectan recomendaciones.
export const PERSONALITY_TAGS = [
  { key: "rapido", label: "Rápido", emoji: "⚡" },
  { key: "elaborado", label: "Elaborado", emoji: "👩‍🍳" },
  { key: "picante", label: "Picante", emoji: "🌶️" },
  { key: "dulce", label: "Dulce", emoji: "🍯" },
  { key: "tradicional", label: "Tradicional", emoji: "🇲🇽" },
  { key: "saludable", label: "Saludable", emoji: "🥗" },
  { key: "vegetariano", label: "Vegetariano", emoji: "🥬" },
  { key: "economico", label: "Económico", emoji: "💸" },
  { key: "reconfortante", label: "Reconfortante", emoji: "🍲" },
  { key: "para_compartir", label: "Para compartir", emoji: "🍽️" },
] as const;

export type PersonalityTagKey = (typeof PERSONALITY_TAGS)[number]["key"];

const BY_KEY = new Map(PERSONALITY_TAGS.map((t) => [t.key, t]));

export function isPersonalityTag(value: string): value is PersonalityTagKey {
  return BY_KEY.has(value as PersonalityTagKey);
}

export function personalityTagLabel(key: string): string {
  return BY_KEY.get(key as PersonalityTagKey)?.label ?? key;
}

export function personalityTagEmoji(key: string): string {
  return BY_KEY.get(key as PersonalityTagKey)?.emoji ?? "🏷️";
}
