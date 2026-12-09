export const dynamic = "force-dynamic";

import { saveLacomerCredentials, clearLacomerCredentials, hasLacomerCredentials } from "@/lib/actions/settings";

// Por ahora solo hay un súper conectado (La Comer) — esta página ya está pensada como la
// futura lista de "mis súpers" (una tarjeta por tienda, cada una con sus credenciales), para
// cuando se agregue soporte multi-súper. El logo de cada tienda (Costco, Fresko, Chedraui...)
// queda pendiente de esa fase: son marcas de terceros y conviene no usar sus logos reales sin
// confirmarlo primero.
const COMING_SOON = ["Costco", "Walmart", "Chedraui", "Fresko"];

export default async function MisSupersPage() {
  const { configured } = await hasLacomerCredentials();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-logo text-3xl font-bold">Mis súpers</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Conecta las cuentas de los súpers donde compras para pedir en automático.
        </p>
      </div>

      <section id="lacomer" className="card scroll-mt-20">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-lg font-extrabold text-white">
              LC
            </span>
            <div>
              <h2 className="font-bold text-ink">La Comer</h2>
              <p className="text-xs text-ink-soft">lacomer.com.mx</p>
            </div>
          </div>
          {configured && <span className="badge-mint shrink-0">✓ Conectada</span>}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-brand-light/50 p-3 text-sm text-ink">
          <span className="shrink-0">🔒</span>
          Tus credenciales se guardan cifradas, nunca en texto plano. Solo se usan para hacer tus
          pedidos.
        </div>

        <h3 className="mt-4 font-bold text-ink">Actualizar credenciales</h3>
        <p className="text-sm text-ink-soft">Si cambiaste tu contraseña en La Comer, vuelve a guardarla aquí.</p>
        <form action={saveLacomerCredentials} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold text-ink-soft">Correo de La Comer</label>
            <input name="email" type="email" required placeholder="nombre@correo.com" className="input mt-1" />
          </div>
          <div>
            <label className="text-xs font-bold text-ink-soft">Contraseña de La Comer</label>
            <input name="password" type="password" required placeholder="••••••••" className="input mt-1" />
          </div>
          <div className="flex items-center gap-4 sm:col-span-2">
            <button type="submit" className="btn-primary">
              Guardar credenciales
            </button>
            {configured && (
              <button
                type="submit"
                form="desconectar-lacomer"
                className="text-sm font-bold text-berry-text"
              >
                🗑️ Desconectar La Comer
              </button>
            )}
          </div>
        </form>
        {configured && (
          <form id="desconectar-lacomer" action={clearLacomerCredentials} className="hidden" />
        )}
      </section>

      <div>
        <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-ink-soft">Próximamente</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COMING_SOON.map((name) => (
            <div key={name} className="card flex items-center gap-3 !p-4 opacity-70">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black/5 text-base">
                🏬
              </span>
              <span>
                <span className="block text-sm font-bold">{name}</span>
                <span className="block text-xs text-ink-soft">Próximamente</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
