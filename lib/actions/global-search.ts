"use server";

import { prisma } from "@/lib/prisma";
import { requireScope, scopeFilter } from "@/lib/household-scope";
import { searchUsers, type UserSearchResult } from "@/lib/actions/follows";

export type GlobalSearchProductResult = { id: string; name: string; brand: string | null; unit: string };
export type GlobalSearchRecipeResult = { id: string; name: string; emoji: string | null };

export type GlobalSearchResults = {
  products: GlobalSearchProductResult[];
  recipes: GlobalSearchRecipeResult[];
  people: UserSearchResult[];
};

const EMPTY: GlobalSearchResults = { products: [], recipes: [], people: [] };

// Buscador global del botón central de la barra inferior: une en un solo resultado lo que
// antes vivía en buscadores sueltos (ProductSearchBar, RecipeSearchGrid, UserSearch) para que
// desde cualquier pantalla se pueda encontrar un producto, una receta o una persona.
export async function globalSearch(query: string): Promise<GlobalSearchResults> {
  const q = query.trim();
  if (q.length < 2) return EMPTY;

  const scope = await requireScope();

  const [products, recipes, people] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...scopeFilter(scope),
        OR: [{ name: { contains: q, mode: "insensitive" } }, { brand: { contains: q, mode: "insensitive" } }],
      },
      select: { id: true, name: true, brand: true, unit: true },
      take: 6,
      orderBy: { name: "asc" },
    }),
    prisma.recipe.findMany({
      where: {
        name: { contains: q, mode: "insensitive" },
        OR: [{ userId: null }, scopeFilter(scope)],
      },
      select: { id: true, name: true, recipeCategory: { select: { emoji: true } } },
      take: 6,
      orderBy: { name: "asc" },
    }),
    searchUsers(q),
  ]);

  return {
    products,
    recipes: recipes.map((r) => ({ id: r.id, name: r.name, emoji: r.recipeCategory?.emoji ?? null })),
    people,
  };
}
