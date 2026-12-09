export const dynamic = "force-dynamic";

import Link from "next/link";
import { getRecipeRecommendations } from "@/lib/actions/recipes";
import { listRecipeCategories } from "@/lib/actions/categories";
import AddRecipeFab from "@/components/AddRecipeFab";
import IngredientSearch from "@/components/IngredientSearch";

export default async function RecetasPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const [recipes, categories] = await Promise.all([getRecipeRecommendations(), listRecipeCategories()]);

  const filtered = cat ? recipes.filter((r) => r.recipeCategoryId === cat) : recipes;

  return (
    <div className="flex flex-col gap-8 pb-20">
      <div>
        <h1 className="font-serif text-3xl">📖 Recetario</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Ordenadas para cocinar fácil: primero tus recetas y las que ya has preparado, luego
          las que menos ingredientes te falten.
        </p>
      </div>

      <IngredientSearch />

      <div className="flex flex-wrap gap-2">
        <Link
          href="/recetas"
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${!cat ? "bg-mint text-white" : "border-2 border-black/10 bg-white"}`}
        >
          Todas
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/recetas?cat=${c.id}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${cat === c.id ? "bg-mint text-white" : "border-2 border-black/10 bg-white"}`}
          >
            {c.emoji} {c.name}
          </Link>
        ))}
      </div>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((r) => {
          const complete = r.totalCount > 0 && r.haveCount === r.totalCount;
          return (
            <Link
              key={r.id}
              href={`/recetas/${r.id}`}
              className="card flex flex-col items-center gap-2 !p-4 text-center transition hover:-translate-y-0.5"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mint-light text-3xl">
                {r.recipeCategoryEmoji ?? "🍽️"}
              </span>
              <div className="text-sm font-bold leading-tight">{r.name}</div>
              <span className={complete ? "badge-mint" : "badge-sun"}>
                {r.haveCount}/{r.totalCount}
              </span>
            </Link>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-ink-soft">No hay recetas en esta categoría todavía.</p>}
      </section>

      <AddRecipeFab categories={categories} />
    </div>
  );
}
