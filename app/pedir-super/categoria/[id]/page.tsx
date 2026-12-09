export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { listProductsGroupedByCategory } from "@/lib/actions/categories";
import { addExistingProductToList, addManualShoppingItem, computeShoppingList } from "@/lib/actions/shopping-list";

export default async function CategoriaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [groups, shoppingList] = await Promise.all([listProductsGroupedByCategory(), computeShoppingList()]);
  const group = groups.find((g) => g.id === id);
  if (!group) notFound();

  const addedNames = new Set(shoppingList.map((r) => r.name.toLowerCase()));

  return (
    <div className="flex flex-col gap-6 pb-20">
      <div>
        <Link href="/pedir-super" className="text-sm font-bold text-brand">
          ← Pedir el súper
        </Link>
        <h1 className="mt-2 font-logo text-3xl font-bold">
          {group.emoji} {group.name}
        </h1>
      </div>

      <div className="card flex flex-col divide-y divide-black/5 !p-0">
        {group.products.length === 0 && (
          <p className="p-5 text-sm text-ink-soft">Todavía no tienes productos guardados en esta categoría.</p>
        )}
        {group.products.map((product) => {
          const added = addedNames.has(product.name.toLowerCase());
          return (
            <div key={product.id} className="flex items-center gap-3 px-5 py-3">
              <div className="flex-1">
                <div className="text-sm font-bold">{product.name}</div>
                {product.brand && <div className="text-xs text-ink-soft">{product.brand}</div>}
              </div>
              {added ? (
                <span className="badge-mint">✓ Agregada</span>
              ) : (
                <form action={addExistingProductToList} className="flex items-center gap-2">
                  <input type="hidden" name="productId" value={product.id} />
                  <input
                    name="quantity"
                    type="number"
                    step="0.5"
                    defaultValue={1}
                    className="w-16 rounded-xl border-2 border-black/10 px-2 py-1 text-sm"
                  />
                  <button type="submit" className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white">
                    + Agregar
                  </button>
                </form>
              )}
            </div>
          );
        })}

        <form action={addManualShoppingItem} className="grid gap-2 px-5 py-4 sm:grid-cols-4">
          <input type="hidden" name="productCategoryId" value={group.id === "sin-categoria" ? "" : group.id} />
          <input name="name" required placeholder="Nombre del producto" className="input sm:col-span-2" />
          <input name="brand" placeholder="Marca (opcional)" className="input" />
          <input name="quantity" type="number" step="0.5" defaultValue={1} className="input" />
          <div className="sm:col-span-4">
            <button type="submit" className="btn-ghost !px-2 !py-1 text-xs text-brand">
              + Agregar otro producto de esta categoría
            </button>
          </div>
        </form>
      </div>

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
