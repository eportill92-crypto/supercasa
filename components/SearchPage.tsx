"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { globalSearch, type GlobalSearchResults } from "@/lib/actions/global-search";
import { addExistingProductToList, addManualShoppingItem } from "@/lib/actions/shopping-list";
import { addMeal } from "@/lib/actions/meal-plan";
import { followTastelist, unfollowTastelist } from "@/lib/actions/tastelists";
import { followUser } from "@/lib/actions/follows";
import { today, MEAL_TYPES, type MealType } from "@/lib/date-utils";
import Avatar from "./Avatar";

const EMPTY: GlobalSearchResults = {
  products: [],
  recipes: [],
  tastelists: [],
  people: [],
  counts: { products: 0, recipes: 0, tastelists: 0, people: 0 },
};

type Category = "todo" | "super" | "recetas" | "tastelists" | "personas";

const CATEGORY_TABS: { value: Category; label: string; emoji: string }[] = [
  { value: "todo", label: "Todo", emoji: "✨" },
  { value: "super", label: "Súper", emoji: "🛒" },
  { value: "recetas", label: "Recetas", emoji: "📘" },
  { value: "tastelists", label: "Tastelists", emoji: "🔖" },
  { value: "personas", label: "Personas", emoji: "👥" },
];

const PREVIEW_LIMIT = 3;
const FULL_LIMIT = 24;
const RECENTS_KEY = "supercasa.recentSearches";

type Recent = { term: string; category: string };

function readRecents(): Recent[] {
  try {
    const raw = localStorage.getItem(RECENTS_KEY);
    return raw ? (JSON.parse(raw) as Recent[]) : [];
  } catch {
    return [];
  }
}

function writeRecents(list: Recent[]) {
  try {
    localStorage.setItem(RECENTS_KEY, JSON.stringify(list));
  } catch {
    // localStorage puede fallar (modo privado) — no es crítico, simplemente no se recuerda.
  }
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-brand">{text.slice(idx, idx + query.trim().length)}</span>
      {text.slice(idx + query.trim().length)}
    </>
  );
}

export default function SearchPage({ weekChips }: { weekChips: string[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("todo");
  const [results, setResults] = useState<GlobalSearchResults>(EMPTY);
  const [isPending, startTransition] = useTransition();
  const [recents, setRecents] = useState<Recent[]>([]);
  const [addedRecipeId, setAddedRecipeId] = useState<string | null>(null);
  const [followingTastelist, setFollowingTastelist] = useState<Record<string, boolean>>({});
  const [followedPerson, setFollowedPerson] = useState<Record<string, string>>({});

  useEffect(() => {
    setRecents(readRecents());
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults(EMPTY);
      return;
    }
    const limit = category === "todo" ? PREVIEW_LIMIT : FULL_LIMIT;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const res = await globalSearch(q, limit);
        setResults(res);
        const dominant =
          res.counts.products > 0
            ? "Súper"
            : res.counts.recipes > 0
              ? "Receta"
              : res.counts.tastelists > 0
                ? "Tastelist"
                : res.counts.people > 0
                  ? "Persona"
                  : null;
        if (dominant) {
          setRecents((prev) => {
            const next = [{ term: q, category: dominant }, ...prev.filter((r) => r.term.toLowerCase() !== q.toLowerCase())].slice(0, 8);
            writeRecents(next);
            return next;
          });
        }
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [query, category]);

  function removeRecent(term: string) {
    setRecents((prev) => {
      const next = prev.filter((r) => r.term !== term);
      writeRecents(next);
      return next;
    });
  }

  function clearRecents() {
    setRecents([]);
    writeRecents([]);
  }

  function onQuickAddRecipe(recipeId: string, mealType: string | null, servings: number) {
    const resolvedMealType: MealType = (MEAL_TYPES as readonly string[]).includes(mealType ?? "") ? (mealType as MealType) : "cena";
    startTransition(async () => {
      await addMeal({ date: today().toISOString().slice(0, 10), mealType: resolvedMealType, recipeId, servings });
      setAddedRecipeId(recipeId);
      setTimeout(() => setAddedRecipeId(null), 2000);
    });
  }

  function onToggleTastelist(id: string, isFollowing: boolean) {
    const next = !isFollowing;
    setFollowingTastelist((prev) => ({ ...prev, [id]: next }));
    startTransition(async () => {
      if (next) await followTastelist(id);
      else await unfollowTastelist(id);
    });
  }

  function onFollowPerson(id: string) {
    setFollowedPerson((prev) => ({ ...prev, [id]: "..." }));
    startTransition(async () => {
      const { status } = await followUser(id);
      setFollowedPerson((prev) => ({ ...prev, [id]: status }));
    });
  }

  const q = query.trim();
  const hasQuery = q.length >= 2;
  const total = category === "todo"
    ? results.counts.products + results.counts.recipes + results.counts.tastelists + results.counts.people
    : category === "super"
      ? results.counts.products
      : category === "recetas"
        ? results.counts.recipes
        : category === "tastelists"
          ? results.counts.tastelists
          : results.counts.people;

  const showSuper = category === "todo" || category === "super";
  const showRecetas = category === "todo" || category === "recetas";
  const showTastelists = category === "todo" || category === "tastelists";
  const showPersonas = category === "todo" || category === "personas";

  return (
    <div className="-mx-4 -mt-6 flex min-h-screen flex-col bg-cream sm:mx-0 sm:mt-0">
      <div className="flex items-center gap-2 bg-white px-4 py-3 sm:rounded-2xl sm:border sm:border-black/5">
        <div className="relative flex-1">
          <svg
            width="18"
            height="18"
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
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca lo que sea…"
            className="input w-full !pl-10"
          />
        </div>
        <Link href="/" className="shrink-0 text-sm font-bold text-brand">
          Cancelar
        </Link>
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-5 py-3">
        {CATEGORY_TABS.map((c) => {
          const count =
            c.value === "super"
              ? results.counts.products
              : c.value === "recetas"
                ? results.counts.recipes
                : c.value === "tastelists"
                  ? results.counts.tastelists
                  : c.value === "personas"
                    ? results.counts.people
                    : null;
          return (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                category === c.value ? "bg-ink text-white" : "border-2 border-black/10 bg-white text-ink"
              }`}
            >
              {c.emoji} {c.label}
              {hasQuery && count !== null && ` ${count}`}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-6 px-5 pb-10">
        {!hasQuery && (
          <>
            <div className="rounded-3xl bg-brand-light p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl">✨</div>
              <h2 className="mt-3 font-logo text-lg font-bold text-brand-text">Busca lo que sea</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Un producto, una receta, una Tastelist o alguien. Todo sale aquí.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink-soft">¿Qué quieres encontrar?</h3>
              <div className="grid grid-cols-2 gap-3">
                <CategoryCard
                  label="Súper"
                  subtitle="Leche, pan, papel higiénico…"
                  background="#2a1422"
                  emoji="🛒"
                  onClick={() => {
                    setCategory("super");
                    inputRef.current?.focus();
                  }}
                />
                <CategoryCard
                  label="Recetas"
                  subtitle="Chilaquiles, sopa de fideo…"
                  background="#8a4fe8"
                  emoji="📘"
                  onClick={() => {
                    setCategory("recetas");
                    inputRef.current?.focus();
                  }}
                />
                <CategoryCard
                  label="Tastelists"
                  subtitle="Antojo de domingo, cenas ligeras…"
                  background="#5b2366"
                  emoji="🔖"
                  onClick={() => {
                    setCategory("tastelists");
                    inputRef.current?.focus();
                  }}
                />
                <CategoryCard
                  label="Personas"
                  subtitle="@usuario, amigos, familia…"
                  background="#b7d1ea"
                  dark
                  emoji="👥"
                  onClick={() => {
                    setCategory("personas");
                    inputRef.current?.focus();
                  }}
                />
              </div>
            </div>

            {recents.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">Búsquedas recientes</h3>
                  <button type="button" onClick={clearRecents} className="text-xs font-bold text-brand">
                    Borrar
                  </button>
                </div>
                <div className="flex flex-col divide-y divide-black/5">
                  {recents.map((r) => (
                    <div key={r.term} className="flex items-center justify-between py-2.5">
                      <button
                        type="button"
                        onClick={() => setQuery(r.term)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm"
                      >
                        <span className="shrink-0 text-ink-soft">🕐</span>
                        <span className="truncate">{r.term}</span>
                      </button>
                      <span className="shrink-0 text-xs text-ink-soft">{r.category}</span>
                      <button
                        type="button"
                        onClick={() => removeRecent(r.term)}
                        aria-label="Quitar"
                        className="ml-2 shrink-0 text-ink-soft hover:text-berry-text"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {weekChips.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink-soft">De tu semana</h3>
                <div className="flex flex-wrap gap-2">
                  {weekChips.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setQuery(c)}
                      className="rounded-full border-2 border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {hasQuery && (
          <>
            <p className="text-sm text-ink-soft">
              {isPending ? "Buscando…" : `${total} resultado${total === 1 ? "" : "s"} para "${q}"`}
            </p>

            {!isPending && total === 0 && (
              <div className="flex flex-col items-center gap-4 py-6 text-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-logo text-xl font-bold">No encontramos &quot;{q}&quot;</h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    Revisa cómo se escribe o búscalo con otra palabra. Si es algo del súper, puedes agregarlo tú.
                  </p>
                </div>
                <form action={addManualShoppingItem} className="w-full">
                  <input type="hidden" name="name" value={q} />
                  <input type="hidden" name="quantity" value={1} />
                  <button type="submit" className="btn-primary w-full">
                    + Agregar &quot;{q}&quot; a mi lista
                  </button>
                </form>
                {weekChips.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink-soft">Quizá buscabas</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {weekChips.slice(0, 3).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setQuery(c)}
                          className="rounded-full border-2 border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <button type="button" onClick={() => setQuery("")} className="text-sm font-bold text-brand underline">
                  Volver a explorar
                </button>
              </div>
            )}

            {showSuper && results.products.length > 0 && (
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 font-logo text-base font-bold">🛒 Súper</h3>
                  {category === "todo" && results.counts.products > results.products.length && (
                    <button type="button" onClick={() => setCategory("super")} className="text-xs font-bold text-brand underline">
                      Ver los {results.counts.products}
                    </button>
                  )}
                </div>
                <div className="flex flex-col divide-y divide-black/5">
                  {results.products.map((p) => (
                    <form
                      key={p.id}
                      action={addExistingProductToList}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">
                        🛍️
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold">
                          <Highlight text={p.name} query={q} />
                        </div>
                        <div className="truncate text-xs text-ink-soft">
                          {p.unit} · {p.categoryName ?? "Súper"}
                        </div>
                      </div>
                      <input type="hidden" name="productId" value={p.id} />
                      <input type="hidden" name="quantity" value={1} />
                      <button
                        type="submit"
                        aria-label="Agregar"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-lg font-bold text-white"
                      >
                        +
                      </button>
                    </form>
                  ))}
                </div>
              </section>
            )}

            {showRecetas && results.recipes.length > 0 && (
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 font-logo text-base font-bold">📘 Recetas</h3>
                  {category === "todo" && results.counts.recipes > results.recipes.length && (
                    <button type="button" onClick={() => setCategory("recetas")} className="text-xs font-bold text-brand underline">
                      Ver los {results.counts.recipes}
                    </button>
                  )}
                </div>
                <div className="flex flex-col divide-y divide-black/5">
                  {results.recipes.map((r) => (
                    <div key={r.id} className="flex items-center gap-3 py-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-light text-lg">
                        {r.emoji ?? "🍽️"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold">
                          <Highlight text={r.name} query={q} />
                        </div>
                        <div className="truncate text-xs text-ink-soft">
                          {r.totalCount > 0 ? `Tienes ${r.haveCount} de ${r.totalCount}` : "En tu recetario"}
                          {r.prepMinutes != null && ` · ${r.prepMinutes} min`}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => onQuickAddRecipe(r.id, r.mealType, r.servings)}
                        aria-label="Agregar a la semana"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white disabled:opacity-50"
                      >
                        {addedRecipeId === r.id ? "✓" : "📅"}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {showTastelists && results.tastelists.length > 0 && (
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 font-logo text-base font-bold">🔖 Tastelists</h3>
                  {category === "todo" && results.counts.tastelists > results.tastelists.length && (
                    <button type="button" onClick={() => setCategory("tastelists")} className="text-xs font-bold text-brand underline">
                      Ver todo
                    </button>
                  )}
                </div>
                <div className="flex flex-col divide-y divide-black/5">
                  {results.tastelists.map((t) => {
                    const isFollowing = followingTastelist[t.id] ?? t.isFollowing;
                    return (
                      <div key={t.id} className="flex items-center gap-3 py-2.5">
                        <Link href={`/tastelists/${t.shareSlug}`} className="flex min-w-0 flex-1 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-lg">
                            {t.coverEmoji}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-bold">
                              <Highlight text={t.name} query={q} />
                            </div>
                            <div className="truncate text-xs text-ink-soft">
                              {t.itemCount} recetas · {t.authorName ?? "alguien"}
                            </div>
                          </div>
                        </Link>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => onToggleTastelist(t.id, isFollowing)}
                          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-50 ${
                            isFollowing ? "border-2 border-black/10 bg-white text-ink" : "bg-brand text-white"
                          }`}
                        >
                          {isFollowing ? "Guardada" : "Guardar"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {showPersonas && results.people.length > 0 && (
              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 font-logo text-base font-bold">👥 Personas</h3>
                  {category === "todo" && results.counts.people > results.people.length && (
                    <button type="button" onClick={() => setCategory("personas")} className="text-xs font-bold text-brand underline">
                      Ver todo
                    </button>
                  )}
                </div>
                <div className="flex flex-col divide-y divide-black/5">
                  {results.people.map((u) => {
                    const followState = followedPerson[u.id];
                    return (
                      <div key={u.id} className="flex items-center gap-3 py-2.5">
                        <Link href={`/perfil/${u.profileSlug}`} className="flex min-w-0 flex-1 items-center gap-3">
                          <Avatar name={u.name} email={u.email} color={u.profileColor} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-bold">
                              <Highlight text={u.name ?? u.email} query={q} />
                            </div>
                            <div className="truncate text-xs text-ink-soft">
                              @{u.profileSlug} · {u.publicTastelistCount} Tastelists
                            </div>
                          </div>
                        </Link>
                        <button
                          type="button"
                          disabled={!!followState}
                          onClick={() => onFollowPerson(u.id)}
                          className="shrink-0 rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-60"
                        >
                          {followState === "pending" ? "Solicitud enviada" : followState === "accepted" ? "Siguiendo" : "Seguir"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function CategoryCard({
  label,
  subtitle,
  background,
  emoji,
  dark = false,
  onClick,
}: {
  label: string;
  subtitle: string;
  background: string;
  emoji: string;
  dark?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-start rounded-3xl p-4 text-left ${dark ? "text-ink" : "text-white"}`}
      style={{ background }}
    >
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${dark ? "bg-white/50" : "bg-white/15"}`}>
        {emoji}
      </span>
      <span className="mt-3 font-logo text-base font-bold">{label}</span>
      <span className="mt-0.5 text-xs opacity-90">{subtitle}</span>
    </button>
  );
}
