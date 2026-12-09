// Catálogo de súpers para multi-súper. automated=true solo en La Comer — es el único con un
// robot de compra real hoy (lib/lacomer/*). colorHex es un color de marca aproximado para el
// badge mientras no se usen logos reales (son marcas de terceros).
export const DEFAULT_STORES = [
  { slug: "lacomer", name: "La Comer", colorHex: "#5b2366", automated: true, sortOrder: 0 },
  { slug: "costco", name: "Costco", colorHex: "#005daa", automated: false, sortOrder: 1 },
  { slug: "walmart", name: "Walmart", colorHex: "#0071ce", automated: false, sortOrder: 2 },
  { slug: "chedraui", name: "Chedraui", colorHex: "#e3001b", automated: false, sortOrder: 3 },
  { slug: "fresko", name: "Fresko", colorHex: "#2a9d3f", automated: false, sortOrder: 4 },
  { slug: "otro", name: "Otro súper", colorHex: "#6b5a68", automated: false, sortOrder: 5 },
];
