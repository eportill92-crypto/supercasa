"use server";

import { prisma } from "@/lib/prisma";
import { requireScope, scopeFilter } from "@/lib/household-scope";
import { requireUserId } from "@/lib/session";
import { searchUsers, type UserSearchResult } from "@/lib/actions/follows";
import { getRecipeRecommendations } from "@/lib/actions/recipes";

export type GlobalSearchProductResult = {
  id: string;
  name: string;
  brand: string | null;
  unit: string;
  categoryName: string | null;
};
export type GlobalSearchRecipeResult = {
  id: string;
  name: string;
  emoji: string | null;
  haveCount: number;
  totalCount: number;
  prepMinutes: number | null;
  mealType: string | null;
  servings: number;
};
export type GlobalSearchTastelistResult = {
  id: string;
  name: string;
  shareSlug: string;
  coverEmoji: string;
  itemCount: number;
  authorName: string | null;
  isFollowing: boolean;
};

export type GlobalSearchResults = {
  products: GlobalSearchProductResult[];
  recipes: GlobalSearchRecipeResult[];
  tastelists: GlobalSearchTastelistResult[];
  people: UserSearchResult[];
  counts: { products: number; recipes: number; tastelists: number; people: number };
};

const EMPTY: GlobalSearchResults = {
  products: [],
  recipes: [],
  tastelists: [],
  people: [],
  counts: { products: 0, recipes: 0, tastelists: 0, people: 0 },
};

// Buscador global de la página /buscar: une en un solo resultado lo que antes vivía en
// buscadores sueltos (ProductSearchBar, RecipeSearchGrid, UserSearch, Tastelists) para que
// desde cualquier pantalla se pueda encontrar un producto, una receta, una Tastelist o una
// persona. `limit` controla cuántos resultados por categoría se traen (preview corto cuando se
// ve "Todo", lista completa cuando el usuario elige una categoría puntual).
export async function globalSearch(query: string, limit = 6): Promise<GlobalSearchResults> {
  const q = query.trim();
  if (q.length < 2) return EMPTY;

  const scope = await requireScope();
  const userId = await requireUserId();

  const [products, productCount, recipesAll, tastelists, tastelistCount, people] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...scopeFilter(scope),
        OR: [{ name: { contains: q, mode: "insensitive" } }, { brand: { contains: q, mode: "insensitive" } }],
      },
      select: { id: true, name: true, brand: true, unit: true, productCategory: { select: { name: true } } },
      take: limit,
      orderBy: { name: "asc" },
    }),
    prisma.product.count({
      where: {
        ...scopeFilter(scope),
        OR: [{ name: { contains: q, mode: "insensitive" } }, { brand: { contains: q, mode: "insensitive" } }],
      },
    }),
    getRecipeRecommendations(),
    prisma.tastelist.findMany({
      where: {
        name: { contains: q, mode: "insensitive" },
        OR: [{ userId }, { visibility: { in: ["link", "publica"] } }],
      },
      select: {
        id: true,
        name: true,
        shareSlug: true,
        coverEmoji: true,
        user: { select: { name: true } },
        _count: { select: { items: true } },
        followers: { where: { userId }, select: { userId: true } },
      },
      take: limit,
      orderBy: { name: "asc" },
    }),
    prisma.tastelist.count({
      where: {
        name: { contains: q, mode: "insensitive" },
        OR: [{ userId }, { visibility: { in: ["link", "publica"] } }],
      },
    }),
    searchUsers(q),
  ]);

  const qLower = q.toLowerCase();
  const matchingRecipes = recipesAll.filter((r) => r.name.toLowerCase().includes(qLower));

  return {
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      unit: p.unit,
      categoryName: p.productCategory?.name ?? null,
    })),
    recipes: matchingRecipes.slice(0, limit).map((r) => ({
      id: r.id,
      name: r.name,
      emoji: r.recipeCategoryEmoji,
      haveCount: r.haveCount,
      totalCount: r.totalCount,
      prepMinutes: r.prepMinutes,
      mealType: r.mealType,
      servings: r.servings,
    })),
    tastelists: tastelists.map((t) => ({
      id: t.id,
      name: t.name,
      shareSlug: t.shareSlug,
      coverEmoji: t.coverEmoji,
      itemCount: t._count.items,
      authorName: t.user.name,
      isFollowing: t.followers.length > 0,
    })),
    people,
    counts: {
      products: productCount,
      recipes: matchingRecipes.length,
      tastelists: tastelistCount,
      people: people.length,
    },
  };
}
