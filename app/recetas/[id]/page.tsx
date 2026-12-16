export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { getRecipeRecommendations, deleteRecipe, updateRecipeServings } from "@/lib/actions/recipes";
import { listMyTastelists, addRecipeToTastelist } from "@/lib/actions/tastelists";
import AddMissingButton from "@/components/RecipeActions";
import AddToWeekButton from "@/components/AddToWeekButton";

const BAND_BY_CATEGORY: Record<string, { bg: string; dark?: boolean }> = {
  Desayunos: { bg: "#e3a157" },
  Comidas: { bg: "#8a4fe8" },
  Cenas: { bg: "#5b2366" },
  Snacks: { bg: "#b7d1ea", dark: true },
};

// Separa las instrucciones (guardadas como un bloque de texto libre) en pasos numerados para
// la vista de "Preparación" — por línea si el usuario ya las escribió así, si no por oración.
function splitSteps(instructions: string): string[] {
  const byLine = instructions
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  if (byLine.length > 1) return byLine;
  return instructions
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [recipes, { owned: myTastelists }] = await Promise.all([getRecipeRecommendations(), listMyTastelists()]);
  const r = recipes.find((recipe) => recipe.id === id);
  if (!r) notFound();

  const band = (r.recipeCategoryName && BAND_BY_CATEGORY[r.recipeCategoryName]) || { bg: "#e9e1f4", dark: true };
  const steps = r.instructions ? splitSteps(r.instructions) : [];

  return (
    <div className="flex flex-col gap-6 pb-10">
      <Link href="/recetas" className="flex w-fit items-center gap-1 text-sm font-bold text-brand">
        ← Recetario
      </Link>

      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8" style={{ background: band.bg }}>
        <div className={`relative z-10 ${band.dark ? "text-ink" : "text-white"}`}>
          {r.recipeCategoryName && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">
              {r.recipeCategoryEmoji} {r.recipeCategoryName.replace(/s$/, "")}
            </span>
          )}
          <h1 className="mt-3 font-logo text-3xl font-bold sm:text-4xl">{r.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
            <span>{r.servings} porciones</span>
            <span>
              {r.haveCount} de {r.totalCount} ingredientes
            </span>
            {r.timesUsedByMe > 0 && (
              <span>
                La preparaste {r.timesUsedByMe} {r.timesUsedByMe === 1 ? "vez" : "veces"}
              </span>
            )}
          </div>
          {r.source === "user" && (
            <form action={updateRecipeServings} className="mt-3 flex items-center gap-2">
              <input type="hidden" name="id" value={r.id} />
              <label className="text-xs font-bold">Porciones</label>
              <input
                name="servings"
                type="number"
                min={1}
                defaultValue={r.servings}
                className="w-16 rounded-lg border-0 px-2 py-1 text-sm text-ink"
              />
              <button type="submit" className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink">
                Guardar
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-logo text-xl font-bold">Ingredientes</h2>
            {r.missing.length > 0 && <span className="text-sm font-bold text-ink-soft">Te faltan {r.missing.length}</span>}
          </div>
          <div className="card flex flex-col divide-y divide-black/5 !p-0">
            {r.allIngredients.map((ing) => {
              const have = ing.have >= ing.quantity;
              return (
                <div key={ing.name} className="flex items-center gap-3 px-5 py-3">
                  <input type="checkbox" checked={have} readOnly className="h-4 w-4 accent-brand" />
                  <span className="flex-1 text-sm font-bold">{ing.name}</span>
                  <span className="text-xs text-ink-soft">
                    {ing.quantity} {ing.unit}
                  </span>
                  <span className={have ? "badge-mint" : "badge-sun"}>{have ? "Tienes" : "Falta"}</span>
                </div>
              );
            })}
            {r.allIngredients.length === 0 && <p className="p-5 text-sm text-ink-soft">Esta receta aún no tiene ingredientes guardados.</p>}
          </div>
          {r.missing.length > 0 && (
            <div className="mt-3">
              <AddMissingButton recipeId={r.id} count={r.missing.length} />
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-2 font-logo text-xl font-bold">Preparación</h2>
          <div className="card">
            {steps.length > 0 ? (
              <ol className="flex flex-col gap-4">
                {steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="text-sm text-ink-soft">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-soft">Esta receta todavía no tiene instrucciones guardadas.</p>
            )}
          </div>
        </section>
      </div>

      <AddToWeekButton recipeId={r.id} defaultServings={r.servings} />

      {myTastelists.length > 0 ? (
        <form action={addRecipeToTastelist} className="card flex flex-wrap items-center gap-2">
          <input type="hidden" name="recipeId" value={r.id} />
          <label className="text-xs font-bold text-ink-soft">Agregar a una Tastelist</label>
          <select name="tastelistId" className="input flex-1" required>
            {myTastelists.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-secondary">
            + Agregar
          </button>
        </form>
      ) : (
        <Link href="/tastelists" className="text-xs font-bold text-brand-text underline">
          Crea una Tastelist para guardar recetas como esta
        </Link>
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
  );
}
