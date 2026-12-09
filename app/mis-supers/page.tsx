export const dynamic = "force-dynamic";

import { saveLacomerCredentials, clearLacomerCredentials, hasLacomerCredentials } from "@/lib/actions/settings";

// Por ahora solo hay un súper conectado (La Comer) — esta página ya está pensada como la
// futura lista de "mis súpers" (una tarjeta por tienda, cada una con sus credenciales), para
// cuando se agregue soporte multi-súper. El logo de cada tienda (Costco, Fresko, Chedraui...)
// queda pendiente de esa fase: son marcas de terceros y conviene no usar sus logos reales sin
// confirmarlo primero.
export default async function MisSupersPage() {
  const { configured } = await hasLacomerCredentials();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-3xl">🏬 Mis súpers</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Conecta las cuentas de los súpers donde compras para pedir en automático.
        </p>
      </div>

      <section id="lacomer" className="card scroll-mt-20">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-lg font-extrabold text-white">
            LC
          </span>
          <div>
            <h2 className="font-bold text-ink">La Comer</h2>
            <p className="text-xs text-ink-soft">lacomer.com.mx</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          Se guardan cifradas (AES-256-GCM) en la base de datos, nunca en texto plano. Aun así,
          solo tú deberías tener acceso a esta app: quien controle el servidor puede en teoría
          descifrarlas.
        </p>
        <div className={`mt-3 rounded-2xl px-3 py-2 text-sm font-semibold ${configured ? "bg-mint-light text-mint-text" : "bg-sun-light text-sun-text"}`}>
          {configured
            ? "✔ Ya hay credenciales guardadas. Vuelve a enviarlas para reemplazarlas."
            : "Aún no has guardado credenciales."}
        </div>
        <form action={saveLacomerCredentials} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input name="email" type="email" required placeholder="Correo de La Comer" className="input" />
          <input name="password" type="password" required placeholder="Contraseña" className="input" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="btn-primary">
              Guardar credenciales
            </button>
          </div>
        </form>
        {configured && (
          <form action={clearLacomerCredentials} className="mt-2">
            <button type="submit" className="text-sm font-semibold text-berry-text hover:underline">
              Eliminar credenciales guardadas
            </button>
          </form>
        )}
      </section>

      <div className="card border-black/5 bg-black/[0.02] text-sm text-ink-soft">
        🔜 Próximamente: Costco, Walmart, Chedraui, Fresko y más — cada quien compra distinto
        según lo que sea.
      </div>
    </div>
  );
}
