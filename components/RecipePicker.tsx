"use client";

import { useState } from "react";

export type PickerRecipe = {
  id: string;
  name: string;
  servings: number;
  categoryId: string | null;
  categoryName: string | null;
  categoryEmoji: string | null;
};

export type PickerCategory = { id: string; name: string; emoji: string };

// Reemplaza el <select> plano de antes: al tocar "+ Agregar platillo" se despliega el
// recetario (buscador + categorías) ahí mismo, en vez de mandar al usuario a otra pantalla.
export default function RecipePicker({
  recipes,
  categories,
  initialRecipeId,
  initialServings,
  onSubmit,
  onCancel,
}: {
  recipes: PickerRecipe[];
  categories: PickerCategory[];
  initialRecipeId?: string;
  initialServings?: number;
  onSubmit: (recipeId: string, servings: number) => void;
  onCancel: () => void;
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string | "all">("all");
  const [recipeId, setRecipeId] = useState<string | null>(initialRecipeId ?? null);
  const [servings, setServings] = useState(initialServings ?? 4);

  if (!recipeId) {
    const filtered = recipes.filter(
      (r) => (cat === "all" || r.categoryId === cat) && r.name.toLowerCase().includes(query.toLowerCase())
    );

    return (
      <div className="card flex w-full max-w-sm flex-col gap-2 !p-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar receta…"
          className="input !py-1.5 text-xs"
          autoFocus
        />
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
          <button
            type="button"
            onClick={() => setCat("all")}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${cat === "all" ? "bg-mint text-white" : "border-2 border-black/10 bg-white"}`}
          >
            Todas
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${cat === c.id ? "bg-mint text-white" : "border-2 border-black/10 bg-white"}`}
            >
              {c.emoji} {c.name}
            </button>
          ))}
        </div>
        <div className="flex max-h-48 flex-col gap-0.5 overflow-y-auto">
          {filtered.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setRecipeId(r.id);
                setServings(r.servings);
              }}
              className="flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold hover:bg-black/5"
            >
              <span>{r.name}</span>
              {r.categoryEmoji && <span aria-hidden>{r.categoryEmoji}</span>}
            </button>
          ))}
          {filtered.length === 0 && <p className="px-2.5 py-3 text-xs text-ink-soft">Sin resultados.</p>}
        </div>
        <button type="button" onClick={onCancel} className="self-start text-xs font-semibold text-ink-soft">
          Cancelar
        </button>
      </div>
    );
  }

  const chosen = recipes.find((r) => r.id === recipeId);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-bold">{chosen?.name}</span>
      <input
        type="number"
        value={servings}
        onChange={(e) => setServings(Number(e.target.value))}
        className="w-14 rounded-lg border-2 border-black/10 px-1.5 py-1 text-xs"
      />
      <button
        type="button"
        onClick={() => onSubmit(recipeId, servings)}
        className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white hover:bg-brand-dark"
      >
        Guardar
      </button>
      <button type="button" onClick={() => setRecipeId(null)} className="text-xs font-semibold text-ink-soft">
        Cambiar
      </button>
      <button type="button" onClick={onCancel} className="text-xs font-semibold text-ink-soft">
        Cancelar
      </button>
    </div>
  );
}
