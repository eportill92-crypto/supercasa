export const dynamic = "force-dynamic";

import Link from "next/link";
import {
  computeShoppingListWithCategory,
  addManualShoppingItem,
  removeManualShoppingItem,
  listManualShoppingItems,
  getShoppingListMemberSummary,
} from "@/lib/actions/shopping-list";
import { listProductCategories, createProductCategoryAction } from "@/lib/actions/categories";
import { getRecurrenceReminders } from "@/lib/actions/recurrence";
import { getHousehold } from "@/lib/actions/household";
import { requireScope, isHouseholdOrderAdmin } from "@/lib/household-scope";
import ShoppingListActions from "@/components/ShoppingListActions";
import RecurrenceReminders from "@/components/RecurrenceReminders";
import Avatar, { AvatarStack } from "@/components/Avatar";
import MergeDuplicateButton from "@/components/MergeDuplicateButton";

const QUICK_ADD_CATEGORIES = ["Higiene personal", "Limpieza del hogar", "Mascotas"];

export default async function ListaCompraPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view: viewParam } = await searchParams;
  const [allRows, allManualItems, categories, recurrenceReminders, household, scope, memberSummary] = await Promise.all([
    computeShoppingListWithCategory(),
    listManualShoppingItems(),
    listProductCategories(),
    getRecurrenceReminders(),
    getHousehold(),
    requireScope(),
    getShoppingListMemberSummary(),
  ]);

  const isOrderAdmin = await isHouseholdOrderAdmin(scope);

  // "Mi lista" solo tiene sentido con hogar (sin hogar, las dos vistas son idénticas) — y solo
  // puede filtrar lo agregado a mano, porque lo automático (plan semanal, pedido anterior) no
  // tiene un único autor claro al que atribuírselo (ver computeShoppingListWithCategory).
  const view = household && viewParam === "mia" ? "mia" : "familiar";
  const rows = view === "mia" ? allRows.filter((r) => r.addedByUserId === scope.userId) : allRows;
  const manualItems = view === "mia" ? allManualItems.filter((i) => i.userId === scope.userId) : allManualItems;

  const quickCategories = categories.filter((c) => QUICK_ADD_CATEGORIES.includes(c.name));

  // Agrupa lo agregado a mano por producto, para avisar una sola vez por grupo cuando 2+
  // personas agregaron lo mismo por separado (ver lib/actions/shopping-list.ts, isDuplicate).
  const manualGroups: { productId: string; items: typeof manualItems }[] = [];
  const groupIndexByProduct = new Map<string, number>();
  for (const item of manualItems) {
    const existingIndex = groupIndexByProduct.get(item.productId);
    if (existingIndex !== undefined) {
      manualGroups[existingIndex].items.push(item);
    } else {
      groupIndexByProduct.set(item.productId, manualGroups.length);
      manualGroups.push({ productId: item.productId, items: [item] });
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-logo text-3xl font-bold">Súper</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Se arma sola con tu semana planeada, tu último pedido y lo que agregues a mano. Ajusta
            cantidades y pide directo.
          </p>
        </div>
        <Link href="/pedir-super" className="shrink-0 rounded-full border-2 border-black/10 px-4 py-2 text-xs font-bold">
          Explorar por categoría
        </Link>
      </div>

      <RecurrenceReminders rows={recurrenceReminders} />

      {household && (
        <div className="flex w-fit gap-1 rounded-full bg-black/5 p-1">
          <Link
            href="/lista-compra"
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              view === "familiar" ? "bg-white text-ink shadow-sm" : "text-ink-soft"
            }`}
          >
            Familiar
          </Link>
          <Link
            href="/lista-compra?view=mia"
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              view === "mia" ? "bg-white text-ink shadow-sm" : "text-ink-soft"
            }`}
          >
            Mi lista
          </Link>
        </div>
      )}

      <section className="card">
        {rows.length === 0 ? (
          <p className="text-sm text-ink-soft">
            {view === "mia"
              ? "No has agregado nada a mano todavía. Lo automático (semana, pedido anterior) se ve en Familiar."
              : "No falta nada por ahora. Cuando planees tu semana o hagas un pedido, aparecerá aquí automáticamente. ✨"}
          </p>
        ) : (
          <ShoppingListActions
            rows={rows}
            hasHousehold={!!household}
            isOrderAdmin={isOrderAdmin}
            memberSummary={memberSummary}
          />
        )}
      </section>

      <section>
        <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink-soft">
          + Agregar a mi lista
        </h2>
        <div className="flex flex-wrap gap-2">
          {quickCategories.map((cat) => (
            <details key={cat.id} className="inline-block">
              <summary className="cursor-pointer list-none rounded-full border-2 border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold">
                {cat.emoji} {cat.name}
              </summary>
              <form action={addManualShoppingItem} className="card mt-2 flex flex-wrap gap-2 !p-3">
                <input type="hidden" name="productCategoryId" value={cat.id} />
                <input name="name" required placeholder="Producto" className="input flex-1 min-w-[140px]" />
                <input name="brand" placeholder="Marca (opcional)" className="input w-32" />
                <input name="quantity" type="number" step="0.5" defaultValue={1} className="input w-20" />
                <button type="submit" className="btn-primary">
                  Agregar
                </button>
              </form>
            </details>
          ))}
          <details className="inline-block">
            <summary className="cursor-pointer list-none rounded-full bg-mint-light px-3.5 py-1.5 text-xs font-bold text-mint-text">
              + Otra categoría
            </summary>
            <form action={createProductCategoryAction} className="card mt-2 flex flex-wrap gap-2 !p-3">
              <input name="emoji" placeholder="🏷️" maxLength={2} className="input w-16 text-center" />
              <input name="name" required placeholder="Nombre de la categoría" className="input flex-1 min-w-[160px]" />
              <button type="submit" className="btn-secondary">
                Crear
              </button>
            </form>
          </details>
        </div>
      </section>

      <section className="card">
        <h2 className="flex items-center gap-2 font-bold text-brand-text">
          <span>➕</span> Agregar algo que falta (fuera de lo automático)
        </h2>
        <form action={addManualShoppingItem} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input name="name" required placeholder="Producto" className="input sm:col-span-2" />
          <input name="unit" placeholder="Unidad" defaultValue="pza" className="input" />
          <input name="quantity" type="number" step="0.5" defaultValue={1} className="input" />
          <div className="sm:col-span-4">
            <button type="submit" className="btn-primary">
              Agregar a la lista
            </button>
          </div>
        </form>

        {manualGroups.length > 0 && (
          <div className="mt-4 flex flex-col gap-1 divide-y divide-black/5">
            {manualGroups.map((group) => {
              const isDuplicate = group.items.length > 1;
              return (
                <div key={group.productId}>
                  {isDuplicate && (
                    <div className="flex flex-wrap items-center gap-2 bg-berry-light/40 px-2 py-1.5 text-xs">
                      <AvatarStack
                        people={[...new Map(group.items.map((i) => [i.userId, i.user])).values()]}
                        size="xs"
                      />
                      <span className="flex-1">
                        ⚠️ <strong>{group.items[0].product.name}</strong> está repetido ({group.items.length}{" "}
                        veces) — a lo mejor fue a propósito.
                      </span>
                      {isOrderAdmin && <MergeDuplicateButton productId={group.productId} />}
                    </div>
                  )}
                  {group.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2 text-sm">
                      <span className="flex items-center gap-2">
                        {item.product.name} × {item.quantity} {item.product.unit}
                        {household && <Avatar name={item.user.name} email={item.user.email} color={item.user.profileColor} size="xs" />}
                      </span>
                      <form action={removeManualShoppingItem}>
                        <input type="hidden" name="id" value={item.id} />
                        <button type="submit" className="text-xs font-semibold text-ink-soft hover:text-berry-text">
                          Quitar
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <p className="text-center text-xs text-ink-soft">
        💡 El precio final lo confirma La Comer al momento de pedir — esto es solo tu lista.
      </p>
    </div>
  );
}
