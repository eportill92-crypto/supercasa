"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { globalSearch, type GlobalSearchResults } from "@/lib/actions/global-search";
import { addExistingProductToList } from "@/lib/actions/shopping-list";

const EMPTY: GlobalSearchResults = { products: [], recipes: [], people: [] };

// Botón central de la barra inferior: busca a la vez productos (para agregar a la lista),
// recetas y personas, en vez de tener un buscador distinto por pantalla.
export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GlobalSearchResults>(EMPTY);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults(EMPTY);
      return;
    }
    const timer = setTimeout(() => {
      startTransition(async () => {
        setResults(await globalSearch(q));
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [query, open]);

  function close() {
    setOpen(false);
    setQuery("");
    setResults(EMPTY);
  }

  const hasQuery = query.trim().length >= 2;
  const hasResults = results.products.length + results.recipes.length + results.people.length > 0;

  const modal = open && (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/45" onClick={close} />
      <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center gap-2 border-b border-black/10 p-4">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-ink-soft"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar productos, recetas, personas…"
            className="flex-1 border-none bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft/60"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-black/5"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {!hasQuery && <p className="px-1 py-6 text-center text-sm text-ink-soft">Escribe al menos 2 letras para buscar.</p>}
          {hasQuery && isPending && <p className="px-1 py-6 text-center text-sm text-ink-soft">Buscando…</p>}
          {hasQuery && !isPending && !hasResults && (
            <p className="px-1 py-6 text-center text-sm text-ink-soft">Sin resultados para “{query.trim()}”.</p>
          )}

          {results.products.length > 0 && (
            <section className="mb-4">
              <h3 className="mb-2 text-xs font-bold uppercase text-ink-soft">Productos</h3>
              <div className="flex flex-col gap-1">
                {results.products.map((p) => (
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
                ))}
              </div>
            </section>
          )}

          {results.recipes.length > 0 && (
            <section className="mb-4">
              <h3 className="mb-2 text-xs font-bold uppercase text-ink-soft">Recetas</h3>
              <div className="flex flex-col gap-1">
                {results.recipes.map((r) => (
                  <Link
                    key={r.id}
                    href={`/recetas/${r.id}`}
                    onClick={close}
                    className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-black/[0.03]"
                  >
                    <span>{r.emoji ?? "🍽️"}</span>
                    <span className="truncate">{r.name}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.people.length > 0 && (
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase text-ink-soft">Personas</h3>
              <div className="flex flex-col gap-1">
                {results.people.map((u) => (
                  <Link
                    key={u.id}
                    href={`/perfil/${u.profileSlug}`}
                    onClick={close}
                    className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-black/[0.03]"
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ background: u.profileColor }}
                    >
                      {(u.name ?? u.email)[0]?.toUpperCase()}
                    </span>
                    <span className="truncate">{u.name ?? u.email}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buscar"
        className="relative flex h-14 w-14 -translate-y-5 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/40 ring-4 ring-white transition hover:-translate-y-6 active:scale-95"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
      {modal && createPortal(modal, document.body)}
    </>
  );
}
