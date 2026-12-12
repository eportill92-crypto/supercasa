"use client";

import { useState, useTransition } from "react";
import { runLacomerOrder } from "@/lib/actions/automation";
import { registerOrder } from "@/lib/actions/orders";
import type { ShoppingListRowWithCategory, ShoppingListMemberSummary } from "@/lib/actions/shopping-list";
import Avatar from "./Avatar";

export default function ShoppingListActions({
  rows,
  hasHousehold = false,
  isOrderAdmin = true,
  memberSummary,
}: {
  rows: ShoppingListRowWithCategory[];
  hasHousehold?: boolean;
  isOrderAdmin?: boolean;
  memberSummary?: ShoppingListMemberSummary;
}) {
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(rows.map((r) => [r.productId, r.suggestedQty]))
  );
  const [selected, setSelected] = useState<Record<string, boolean>>(
    Object.fromEntries(rows.map((r) => [r.productId, true]))
  );
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);

  const selectedItems = rows
    .filter((r) => selected[r.productId])
    .map((r) => ({ productId: r.productId, quantity: quantities[r.productId] ?? r.suggestedQty }))
    .filter((i) => i.quantity > 0);

  function orderAutomatically() {
    setResult(null);
    startTransition(async () => {
      try {
        const res = await runLacomerOrder({ items: selectedItems });
        setResult(res.message);
      } catch (err) {
        setResult(err instanceof Error ? err.message : "Error al pedir automáticamente");
      }
    });
  }

  function registerManually() {
    setResult(null);
    startTransition(async () => {
      try {
        await registerOrder({ items: selectedItems, source: "manual" });
        setResult("Pedido registrado manualmente. ✅");
      } catch (err) {
        setResult(err instanceof Error ? err.message : "Error al registrar el pedido");
      }
    });
  }

  function stepQuantity(productId: string, delta: number) {
    setQuantities((prev) => {
      const current = prev[productId] ?? rows.find((r) => r.productId === productId)?.suggestedQty ?? 1;
      return { ...prev, [productId]: Math.max(0, Math.round((current + delta) * 100) / 100) };
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="flex flex-col">
        {rows.map((row, i) => {
          const showHeader = i === 0 || rows[i - 1].categoryName !== row.categoryName;
          return (
            <div key={row.productId}>
              {showHeader && (
                <div className="mt-3 mb-1 text-xs font-extrabold uppercase tracking-wide text-ink-soft first:mt-0">
                  {row.categoryEmoji} {row.categoryName}
                </div>
              )}
              <div className="flex items-center gap-3 border-t border-black/5 py-2.5 first:border-0">
                <input
                  type="checkbox"
                  checked={selected[row.productId] ?? true}
                  onChange={(e) => setSelected((prev) => ({ ...prev, [row.productId]: e.target.checked }))}
                  className="h-4 w-4 accent-brand"
                />
                <div className="flex-1">
                  <div className="text-sm font-bold">
                    {row.name}
                    {row.brand && <span className="ml-1.5 font-normal text-ink-soft">· {row.brand}</span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    {row.reason === "plan_semana" ? (
                      <span className="badge-brand">De tu semana</span>
                    ) : row.reason === "pedido_anterior" ? (
                      <span className="badge-mint">De tu pedido anterior</span>
                    ) : (
                      <>
                        <span className="badge-grape">Agregado a mano</span>
                        {hasHousehold && row.addedByEmail && (
                          <Avatar name={row.addedByName} email={row.addedByEmail} color={row.addedByProfileColor ?? undefined} size="xs" />
                        )}
                      </>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Menos"
                    onClick={() => stepQuantity(row.productId, -(row.unit === "pza" || row.unit === "paquete" ? 1 : 0.1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black/10 text-sm font-bold text-ink-soft"
                  >
                    −
                  </button>
                  <span className="w-12 text-center text-sm font-bold">
                    {quantities[row.productId] ?? row.suggestedQty}
                  </span>
                  <button
                    type="button"
                    aria-label="Más"
                    onClick={() => stepQuantity(row.productId, row.unit === "pza" || row.unit === "paquete" ? 1 : 0.1)}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-black/10 text-sm font-bold text-ink-soft"
                  >
                    +
                  </button>
                </div>
                <span className="w-14 shrink-0 text-xs text-ink-soft">{row.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card flex flex-col gap-3 lg:sticky lg:top-24">
        <div className="text-xs font-bold text-ink-soft">Tu pedido</div>
        <div className="font-logo text-2xl font-bold">
          {selectedItems.length} producto{selectedItems.length === 1 ? "" : "s"}
        </div>
        <p className="text-xs text-ink-soft">El precio final lo confirma La Comer al pedir.</p>
        {hasHousehold && !isOrderAdmin ? (
          <p className="rounded-2xl bg-black/[0.03] p-3 text-xs font-semibold text-ink-soft">
            Solo quien creó tu cuenta familiar puede confirmar el pedido en La Comer.
          </p>
        ) : (
          <button
            type="button"
            disabled={isPending || selectedItems.length === 0}
            onClick={orderAutomatically}
            className="btn-primary mt-1 w-full"
          >
            {isPending ? "Pidiendo..." : "🛒 Pedir en La Comer"}
          </button>
        )}
        <button
          type="button"
          disabled={isPending || selectedItems.length === 0}
          onClick={registerManually}
          className="btn-secondary w-full"
        >
          Ya lo compré en tienda
        </button>
        <p className="text-xs text-ink-soft">
          Hacemos el pedido por ti con tu cuenta de La Comer y tu dirección guardada. Pagas al
          recibir.
        </p>
        {result && <div className="rounded-2xl bg-brand-light/50 p-3 text-sm text-brand-text">{result}</div>}

        {hasHousehold && memberSummary && (
          <div className="border-t border-black/5 pt-3">
            <button
              type="button"
              onClick={() => setShowSummary((v) => !v)}
              className="text-xs font-bold text-brand-text underline"
            >
              {showSummary ? "Ocultar" : "Ver"} resumen por integrante
            </button>
            {showSummary && (
              <div className="mt-2 flex flex-col gap-1.5">
                {memberSummary.members.map((m) => (
                  <div key={m.userId} className="flex items-center gap-2 text-xs">
                    <Avatar name={m.name} email={m.email} color={m.profileColor} size="xs" />
                    <span className="flex-1">{m.name ?? m.email}</span>
                    <span className="font-bold text-ink-soft">{m.manualCount}</span>
                  </div>
                ))}
                {memberSummary.automaticCount > 0 && (
                  <div className="flex items-center gap-2 text-xs text-ink-soft">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/10 text-[10px]">
                      🔄
                    </span>
                    <span className="flex-1">Automático (semana / pedido anterior)</span>
                    <span className="font-bold">{memberSummary.automaticCount}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
