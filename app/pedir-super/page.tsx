export const dynamic = "force-dynamic";

import Link from "next/link";
import { listProductsGroupedByCategory, createProductCategoryAction } from "@/lib/actions/categories";
import { addExistingProductToList, computeShoppingList, getFrequentlyOrderedProducts } from "@/lib/actions/shopping-list";
import ProductSearchBar from "@/components/ProductSearchBar";

export default async function PedirSuperPage() {
  const [groups, shoppingList, frequentProducts] = await Promise.all([
    listProductsGroupedByCategory(),
    computeShoppingList(),
    getFrequentlyOrderedProducts(),
  ]);

  const suggested = shoppingList.filter((r) => r.reason !== "agregado_manual");
  const allProducts = groups.flatMap((g) => g.products.map((p) => ({ id: p.id, name: p.name, brand: p.brand, unit: p.unit })));

  return (
    <div className="flex flex-col gap-8 pb-20">
      <div>
        <h1 className="font-logo text-3xl font-bold">Pedir el súper</h1>
        <p className="mt-1 text-sm text-ink-soft">Arma tu pedido por categoría. Lo que agregues aquí se suma a tu lista.</p>
      </div>

      <ProductSearchBar products={allProducts} />

      <Link
        href="/basicos-hogar"
        className="flex items-center gap-4 rounded-3xl bg-brand-light p-5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-brand">✨</span>
        <span className="flex-1 text-sm font-semibold text-ink">
          ¿No sabes por dónde empezar? Mira lo que casi toda casa necesita reponer.
        </span>
        <span className="shrink-0 rounded-full bg-ink px-4 py-2 text-xs font-bold whitespace-nowrap text-white">
          Básicos del hogar
        </span>
      </Link>

      {suggested.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink-soft">
            Sugerido de tu semana y tu último pedido
          </h2>
          <div className="flex flex-wrap gap-2">
            {suggested.map((row) => (
              <form key={row.productId} action={addExistingProductToList}>
                <input type="hidden" name="productId" value={row.productId} />
                <input type="hidden" name="quantity" value={row.suggestedQty} />
                <button
                  type="submit"
                  className="rounded-full border-2 border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold text-ink"
                >
                  {row.name} <span className="font-black text-brand">+</span>
                </button>
              </form>
            ))}
          </div>
        </section>
      )}

      {frequentProducts.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink-soft">Lo pides seguido</h2>
          <div className="flex flex-wrap gap-2">
            {frequentProducts.map((p) => (
              <form key={p.productId} action={addExistingProductToList}>
                <input type="hidden" name="productId" value={p.productId} />
                <input type="hidden" name="quantity" value={1} />
                <button
                  type="submit"
                  className="rounded-full border-2 border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold text-ink"
                >
                  {p.name} <span className="font-black text-brand">+</span>
                </button>
              </form>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-ink-soft">Categorías</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {groups.map((group) => (
            <Link
              key={group.id}
              href={`/pedir-super/categoria/${group.id}`}
              className="card flex items-start gap-3 !p-4 transition hover:-translate-y-0.5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">
                {group.emoji}
              </span>
              <span className="min-w-0 flex-1 font-bold text-ink">{group.name}</span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                  group.products.length > 0 ? "bg-brand text-white" : "text-ink-soft"
                }`}
              >
                {group.products.length}
              </span>
            </Link>
          ))}

          <details className="card !p-0 open:col-span-2 sm:open:col-span-3 lg:open:col-span-4">
            <summary className="flex h-full cursor-pointer list-none items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-black/15 p-4 text-sm font-bold text-brand">
              + Crear categoría
            </summary>
            <form action={createProductCategoryAction} className="flex gap-2 border-t border-black/5 p-4">
              <input name="emoji" placeholder="🏷️" maxLength={2} className="input w-16 text-center" />
              <input name="name" required placeholder="Nombre de la categoría" className="input flex-1" />
              <button type="submit" className="btn-secondary">
                Crear
              </button>
            </form>
          </details>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-16 z-10 px-4 lg:sticky lg:bottom-4 lg:px-0">
        <Link
          href="/lista-compra"
          className="mx-auto flex max-w-[1200px] items-center justify-between rounded-full bg-ink px-6 py-4 text-sm font-bold text-white shadow-lg"
        >
          <span>{shoppingList.length} productos en tu lista</span>
          <span className="flex items-center gap-1.5 rounded-full bg-brand px-4 py-2">
            Ver mi lista <span aria-hidden>→</span>
          </span>
        </Link>
      </div>
    </div>
  );
}
