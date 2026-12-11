export const dynamic = "force-dynamic";

import Link from "next/link";
import { getRecipeRecommendations } from "@/lib/actions/recipes";
import { listRecipeCategories } from "@/lib/actions/categories";
import AddRecipeFab from "@/components/AddRecipeFab";
import IngredientSearch from "@/components/IngredientSearch";

const BAND_BY_CATEGORY: Record<string, { bg: string; dark?: boolean }> = {
  Desayunos: { bg: "#e3a157" },
  Comidas: { bg: "#8a4fe8" },
  Cenas: { bg: "#5b2366" },
  Snacks: { bg: "#b7d1ea", dark: true },
};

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

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((r) => {
          const categoryName = r.recipeCategoryId ? categoryNameById.get(r.recipeCategoryId) : undefined;
          const band = (categoryName && BAND_BY_CATEGORY[categoryName]) || { bg: "#e9e1f4", dark: true };
          const complete = r.totalCount > 0 && r.haveCount === r.totalCount;
          return (
            <Link
              key={r.id}
              href={`/recetas/${r.id}`}
              className="card flex flex-col gap-0 overflow-hidden !p-0 transition hover:-translate-y-0.5"
            >
              <div
                className={`flex h-20 items-center justify-center text-3xl ${band.dark ? "text-ink" : "text-white"}`}
                style={{ background: band.bg }}
              >
                {r.recipeCategoryEmoji ?? "🍽️"}
              </div>
              <div className="flex flex-1 flex-col gap-1 p-4">
                {categoryName && <div className="text-xs text-ink-soft">{categoryName.replace(/s$/, "")}</div>}
                <div className="text-sm font-bold leading-tight">{r.name}</div>
                <span className={`mt-1 self-start ${complete ? "badge-mint" : "badge-sun"}`}>
                  {r.haveCount} de {r.totalCount} ingredientes
                </span>
              </div>
            </Link>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-ink-soft">No hay recetas en esta categoría todavía.</p>}
      </section>
    </div>
  );
}
