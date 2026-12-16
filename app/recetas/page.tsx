export const dynamic = "force-dynamic";

import Link from "next/link";
import { getRecipeRecommendations } from "@/lib/actions/recipes";
import { listRecipeCategories } from "@/lib/actions/categories";
import AddRecipeFab from "@/components/AddRecipeFab";
import IngredientSearch from "@/components/IngredientSearch";
import RecipeSearchGrid from "@/components/RecipeSearchGrid";

export default async function RecetasPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const [recipes, categories] = await Promise.all([getRecipeRecommendations(), listRecipeCategories()]);

  const filtered = cat ? recipes.filter((r) => r.recipeCategoryId === cat) : recipes;
  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="flex flex-col gap-8 pb-20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-logo text-3xl font-bold">Recetario</h1>
          <p className="mt-1 max-w-lg text-sm text-ink-soft">
            Primero tus recetas y las que ya has preparado; luego las que menos ingredientes te
            falten.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/tastelists" className="btn-secondary">
            🍽️ Tastelists
          </Link>
          <AddRecipeFab categories={categories} variant="button" />
        </div>
      </div>

      <IngredientSearch />

      <div className="flex flex-wrap gap-2 overflow-x-auto">
        <Link
          href="/recetas"
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${!cat ? "bg-ink text-white" : "border-2 border-black/10 bg-white"}`}
        >
          Todas
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/recetas?cat=${c.id}`}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${cat === c.id ? "bg-ink text-white" : "border-2 border-black/10 bg-white"}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <RecipeSearchGrid recipes={filtered} categoryNameById={Object.fromEntries(categoryNameById)} />
    </div>
  );
}
