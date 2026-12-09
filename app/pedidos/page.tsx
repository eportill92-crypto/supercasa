export const dynamic = "force-dynamic";

import { listOrders, getLastOrder, listAllProducts } from "@/lib/actions/orders";
import { listAutomationLogs } from "@/lib/actions/automation";
import RegisterOrderForm from "@/components/RegisterOrderForm";

export default async function PedidosPage() {
  const [orders, lastOrder, products, automationLogs] = await Promise.all([
    listOrders(),
    getLastOrder(),
    listAllProducts(),
    listAutomationLogs(),
  ]);
  const pendingOrErrorLogs = automationLogs.filter((l) => l.status !== "success");

  const initialRows =
    lastOrder?.items.map((i) => ({ productId: i.productId, quantity: i.quantity })) ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-logo text-3xl font-bold">Pedidos</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Registra lo que compraste, en La Comer o en tienda, para llevar tu historial y saber
          qué se te está acabando.
        </p>
      </div>

      <section className="card">
        <h2 className="flex items-center gap-3 font-logo text-lg font-bold text-ink">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4v16h16v-7M17.5 2.5a2.1 2.1 0 0 1 3 3L12 14l-4 1 1-4Z" />
            </svg>
          </span>
          Registrar un pedido
        </h2>
        {products.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            Primero agrega productos a tu lista de compra o planea tu semana para poder
            registrarlos aquí.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm text-ink-soft">Ya viene con tu último pedido. Ajusta y guarda.</p>
            <div className="mt-4">
              <RegisterOrderForm products={products} initialRows={initialRows} />
            </div>
          </>
        )}
      </section>

      {pendingOrErrorLogs.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-bold text-ink">
            <span>🤖</span> Robot de compra — en curso / con errores
          </h2>
          <p className="mb-3 text-sm text-ink-soft">
            Cuando el pedido se dispara desde el sitio en producción, corre en GitHub Actions y
            puede tardar unos minutos en aparecer arriba en Pedidos. Aquí ves el estado mientras
            tanto, o si algo falló.
          </p>
          <div className="flex flex-col gap-2">
            {pendingOrErrorLogs.map((log) => (
              <div
                key={log.id}
                className={`card !p-3 text-sm ${
                  log.status === "error" ? "border-berry/30 bg-berry-light/50 text-berry-text" : "border-sun/30 bg-sun-light/50 text-sun-text"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">{log.status === "error" ? "❌ Error" : "⏳ En proceso"}</span>
                  <span className="text-xs opacity-70">
                    {new Date(log.startedAt).toLocaleString("es-MX", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
                {log.message && <p className="mt-1">{log.message}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 font-logo text-xl font-bold text-ink">Historial</h2>
        <div className="flex flex-col gap-3">
          {orders.map((order) => (
            <div key={order.id} className="card flex items-start gap-3 !p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 5h11v10H4ZM15 9h3l2 3v3h-5ZM7 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold">
                  {new Date(order.placedAt).toLocaleString("es-MX", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </div>
                <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-soft">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.product.name} × {item.quantity} {item.product.unit}
                    </li>
                  ))}
                </ul>
                {order.notes && <p className="mt-1 text-xs text-ink-soft">{order.notes}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="badge-grape">{order.source === "automatico" ? "Automático" : "Manual"}</span>
                  <span className={order.status === "completado" ? "badge-mint" : "badge-sun"}>
                    {order.status === "completado" && "✓ "}
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {orders.length === 0 && <p className="text-sm text-ink-soft">Aún no hay pedidos registrados.</p>}
        </div>
      </section>
    </div>
  );
}
