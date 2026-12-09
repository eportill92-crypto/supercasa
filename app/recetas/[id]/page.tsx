export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { getRecipeRecommendations, deleteRecipe, updateRecipeServings } from "@/lib/actions/recipes";
import AddMissingButton from "@/components/RecipeActions";

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipes = await getRecipeRecommendations();
  const r = recipes.find((recipe) => recipe.id === id);
  if (!r) notFound();

  const complete = r.totalCount > 0 && r.haveCount === r.totalCount;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/recetas" className="flex w-fit items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink">
        ← Recetario
      </Link>

      <div className="flex items-start gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-mint-light text-3xl">
          {r.recipeCategoryEmoji ?? "🍽️"}
        </span>
        <div>
          <h1 className="font-serif text-2xl">{r.name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {r.recipeCategoryName && (
              <span className="badge-grape">
                {r.recipeCategoryEmoji} {r.recipeCategoryName}
              </span>
            )}
            {r.source === "user" && <span className="badge-mint">Tuya</span>}
            {r.timesUsedByMe > 0 && (
              <span className="text-xs text-ink-soft">
                La preparaste {r.timesUsedByMe} {r.timesUsedByMe === 1 ? "vez" : "veces"}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="card flex flex-col gap-4">
        <div className="flex items-center justify-between">
          {r.source === "user" ? (
            <form action={updateRecipeServings} className="flex items-center gap-2">
              <input type="hidden" name="id" value={r.id} />
              <label className="text-sm font-semibold text-ink-soft">Porciones</label>
              <input
                name="servings"
                type="number"
                min={1}
                defaultValue={r.servings}
                className="w-16 rounded-lg border-2 border-black/10 px-2 py-1 text-sm"
              />
              <button type="submit" className="btn-ghost !px-2 !py-1 text-xs">
                Guardar
              </button>
            </form>
          ) : (
            <span className="text-sm text-ink-soft">{r.servings} porciones</span>
          )}
          <span className={complete ? "badge-mint" : "badge-sun"}>
            {r.haveCount}/{r.totalCount} ingredientes
          </span>
        </div>

        {r.instructions && <p className="text-sm text-ink-soft">{r.instructions}</p>}

        {r.missing.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">Te falta</p>
            <p className="mt-1 text-sm text-ink-soft">
              {r.missing.map((m) => `${m.name} (${m.needed} ${m.unit})`).join(", ")}
            </p>
            <div className="mt-2">
              <AddMissingButton recipeId={r.id} />
            </div>
          </div>
        )}

        {r.source === "user" && (
          <form action={deleteRecipe}>
            <input type="hidden" name="id" value={r.id} />
            <button type="submit" className="self-start text-xs font-semibold text-ink-soft hover:text-berry-text">
              Eliminar receta
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
