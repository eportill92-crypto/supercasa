"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Recipe = {
  id: string;
  name: string;
  recipeCategoryId: string | null;
  recipeCategoryEmoji: string | null;
  haveCount: number;
  totalCount: number;
};

const BAND_BY_CATEGORY: Record<string, { bg: string; dark?: boolean }> = {
  Desayunos: { bg: "#e3a157" },
  Comidas: { bg: "#8a4fe8" },
  Cenas: { bg: "#5b2366" },
  Snacks: { bg: "#b7d1ea", dark: true },
};

export default function RecipeSearchGrid({
  recipes,
  categoryNameById,
}: {
  recipes: Recipe[];
  categoryNameById: Record<string, string>;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recipes;
    return recipes.filter((r) => r.name.toLowerCase().includes(q));
  }, [query, recipes]);

  return (
    <>
      <div className="relative">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar una receta…"
          className="input w-full !pl-10"
        />
      </div>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((r) => {
          const categoryName = r.recipeCategoryId ? categoryNameById[r.recipeCategoryId] : undefined;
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
        {filtered.length === 0 && (
          <p className="text-sm text-ink-soft">
            {query.trim() ? "No encontramos ninguna receta con ese nombre." : "No hay recetas en esta categoría todavía."}
          </p>
        )}
      </section>
    </>
  );
}
