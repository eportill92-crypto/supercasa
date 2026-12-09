// Normaliza nombres de ingredientes para poder unificarlos al armar la lista de compra:
// "cubos de aguacate", "jugo de limón" y "aguacate picado" deben sumarse al mismo renglón que
// "aguacate" y "limón" en vez de crear productos duplicados. No es NLP de verdad — son reglas
// simples (prefijos/sufijos de preparación + un diccionario corto de sinónimos) que cubren los
// casos más comunes de un recetario casero; lo que no reconozca se queda como viene.
const PREP_PREFIXES =
  /^(cubos?|trozos?|tiras?|rodajas?|rebanadas?|l[aá]minas?|ralladura|pur[ée]|jugo|zumo|crema|hojas?|ramas?|dientes?|pizca)\s+de\s+/i;

const PREP_SUFFIXES =
  /\s+(picad[oa]s?|rallad[oa]s?|rebanad[oa]s?|en\s+cubos|en\s+rodajas|en\s+tiras|en\s+l[aá]minas|al\s+gusto|fresc[oa]s?|molid[oa]s?|trocead[oa]s?|cortad[oa]s? en .+)$/i;

// Sinónimos que las reglas de arriba no capturan (nombres distintos para lo mismo, no una
// variante de preparación).
const SYNONYMS: Record<string, string> = {
  jitomate: "jitomate",
  tomate: "jitomate",
  "cebolla blanca": "cebolla",
  "cebolla morada": "cebolla",
  "chile serrano": "chile serrano",
};

export function normalizeIngredientName(raw: string): string {
  let name = raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, ""); // quita acentos para comparar (aguacate = aguacate)

  name = name.replace(PREP_PREFIXES, "").replace(PREP_SUFFIXES, "").trim();

  return SYNONYMS[name] ?? name;
}
