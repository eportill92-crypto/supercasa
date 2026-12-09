export const dynamic = "force-dynamic";

import Link from "next/link";
import { addManualShoppingItem, computeShoppingList } from "@/lib/actions/shopping-list";
import { listProductCategories } from "@/lib/actions/categories";
import { BASICS_HOGAR as BASICS } from "@/lib/basics-hogar-seed";

export default async function BasicosHogarPage() {
  const [categories, shoppingList] = await Promise.all([listProductCategories(), computeShoppingList()]);
  const categoryIdByName = new Map(categories.map((c) => [c.name, c.id]));
  const addedNames = new Set(shoppingList.map((r) => r.name.toLowerCase()));

  return (
    <div className="flex flex-col gap-8 pb-20">
      <div>
        <Link href="/pedir-super" className="text-sm font-bold text-brand">
          ← Pedir el súper
        </Link>
        <h1 className="mt-2 font-logo text-3xl font-bold">Básicos del hogar</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Esto es solo inspiración: lo que casi toda casa tiene que reponer. Agrega lo que sí
          uses; el resto lo ignoramos.
        </p>
      </div>

      {BASICS.map((group) => (
        <section key={group.section}>
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-light text-base">
              {group.emoji}
            </span>
            {group.section}
          </h2>
          <div className="card flex flex-col divide-y divide-black/5 !p-0">
            {group.items.map((name) => {
              const added = addedNames.has(name.toLowerCase());
              return (
                <div key={name} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex-1 text-sm font-bold">{name}</span>
                  {added ? (
                    <span className="badge-mint">✓ Agregada</span>
                  ) : (
                    <form action={addManualShoppingItem}>
                      <input type="hidden" name="name" value={name} />
                      <input type="hidden" name="quantity" value={1} />
                      <input type="hidden" name="productCategoryId" value={categoryIdByName.get(group.category) ?? ""} />
                      <button type="submit" className="rounded-full border-2 border-black/10 px-3.5 py-1.5 text-xs font-bold text-ink">
                        + Agregar
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <div className="fixed inset-x-0 bottom-16 z-10 px-4 lg:sticky lg:bottom-4 lg:px-0">
        <Link
          href="/lista-compra"
          className="mx-auto block max-w-[1200px] rounded-full bg-brand px-6 py-4 text-center text-sm font-bold text-white shadow-lg"
        >
          Ir a mi lista · {shoppingList.length} agregados
        </Link>
      </div>
    </div>
  );
}
