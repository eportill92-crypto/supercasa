"use client";

import { useMemo, useState } from "react";
import { addExistingProductToList } from "@/lib/actions/shopping-list";

type ProductRow = { id: string; name: string; brand: string | null; unit: string };

export default function ProductSearchBar({ products }: { products: ProductRow[] }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.brand?.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, products]);

  return (
    <div className="relative">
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
          placeholder="Buscar producto o marca…"
          className="input w-full !pl-10"
        />
      </div>
      {query.trim() && (
        <div className="absolute z-10 mt-2 flex w-full flex-col gap-1 rounded-2xl border border-black/10 bg-white p-2 shadow-lg">
          {results.length === 0 ? (
            <p className="px-2 py-1.5 text-sm text-ink-soft">Sin resultados.</p>
          ) : (
            results.map((p) => (
              <form
                key={p.id}
                action={addExistingProductToList}
                className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-black/[0.03]"
              >
                <input type="hidden" name="productId" value={p.id} />
                <input type="hidden" name="quantity" value={1} />
                <span className="min-w-0 flex-1 truncate">
                  {p.name} {p.brand && <span className="text-ink-soft">· {p.brand}</span>}
                </span>
                <button type="submit" className="shrink-0 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
                  Agregar
                </button>
              </form>
            ))
          )}
        </div>
      )}
    </div>
  );
}
