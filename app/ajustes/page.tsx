export const dynamic = "force-dynamic";

import Link from "next/link";
import {
  saveDeliveryAddress,
  getDefaultAddress,
  getAutoOrderEnabled,
  setAutoOrderEnabled,
  getPreferredPaymentMethod,
  setPreferredPaymentMethod,
  getProfile,
} from "@/lib/actions/settings";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import ChangePasswordForm from "@/components/ChangePasswordForm";

export default async function AjustesPage() {
  const [address, autoOrderEnabled, preferredPaymentMethod, profile] = await Promise.all([
    getDefaultAddress(),
    getAutoOrderEnabled(),
    getPreferredPaymentMethod(),
    getProfile(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-3xl">⚙️ Ajustes</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Dirección de entrega, forma de pago, pedido automático y contraseña.
        </p>
      </div>

      <section className="card">
        <h2 className="flex items-center gap-2 font-bold text-sun-text">
          <span>💳</span> Método de pago contra entrega
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          El repartidor necesita saber con qué vas a pagar para traer la máquina correcta (o
          nada, si es en efectivo). Nunca se guardan datos de tarjeta — solo eliges cuál usarás
          al momento de la entrega.
        </p>
        <form action={setPreferredPaymentMethod} className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap gap-3">
            {PAYMENT_METHODS.map((m) => (
              <label
                key={m.value}
                className="flex items-center gap-2 rounded-2xl border-2 border-black/10 px-4 py-2.5 text-sm font-semibold has-[:checked]:border-sun has-[:checked]:bg-sun-light has-[:checked]:text-sun-text"
              >
                <input
                  type="radio"
                  name="preferredPaymentMethod"
                  value={m.value}
                  defaultChecked={preferredPaymentMethod === m.value}
                  className="accent-sun"
                />
                {m.label}
              </label>
            ))}
          </div>
          <button type="submit" className="btn-primary self-start">
            Guardar
          </button>
        </form>
      </section>

      <section className="card">
        <h2 className="flex items-center gap-2 font-bold text-mint-text">
          <span>📍</span> Dirección de entrega
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Se usa para llenar el checkout automáticamente y para pedir pago contra entrega.
        </p>
        <form action={saveDeliveryAddress} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input name="street" required defaultValue={address?.street} placeholder="Calle" className="input sm:col-span-2" />
          <input name="extNumber" defaultValue={address?.extNumber ?? ""} placeholder="Número exterior" className="input" />
          <input name="intNumber" defaultValue={address?.intNumber ?? ""} placeholder="Número interior (opcional)" className="input" />
          <input name="neighborhood" defaultValue={address?.neighborhood ?? ""} placeholder="Colonia" className="input sm:col-span-2" />
          <input name="city" required defaultValue={address?.city} placeholder="Ciudad / Alcaldía" className="input" />
          <input name="state" required defaultValue={address?.state} placeholder="Estado" className="input" />
          <input name="zip" required defaultValue={address?.zip} placeholder="Código postal" className="input" />
          <input name="phone" defaultValue={address?.phone ?? ""} placeholder="Teléfono de contacto" className="input" />
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary">
              Guardar dirección
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2 className="flex items-center gap-2 font-bold text-grape-text">
          <span>🤖</span> Pedido automático programado
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          El botón &quot;Pedir en La Comer&quot; de la lista de compra siempre es manual — lo
          disparas tú. Esto es aparte: si lo activas, un robot programado revisa tu lista de
          compra todos los días y pide automáticamente lo que falte, usando tus credenciales y
          dirección de arriba (necesitas tenerlas guardadas en Mis súpers).
        </p>
        <form action={setAutoOrderEnabled} className="mt-4">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              name="autoOrderEnabled"
              defaultChecked={autoOrderEnabled}
              className="h-4 w-4 accent-brand"
            />
            Pedir automáticamente lo que falte, todos los días
          </label>
          <button type="submit" className="btn-primary mt-3">
            Guardar
          </button>
        </form>
      </section>

      <section className="card">
        <h2 className="flex items-center gap-2 font-bold text-ink">
          <span>🔒</span> Contraseña
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          {profile.hasPassword
            ? "Cambia la contraseña con la que entras usando tu correo."
            : "Tu cuenta solo inicia sesión con Google todavía. Crea una contraseña si también quieres poder entrar con correo y contraseña."}
        </p>
        <ChangePasswordForm hasPassword={profile.hasPassword} />
      </section>

      <Link href="/bienvenida" className="text-center text-sm font-bold text-ink-soft underline">
        Volver a configurar (onboarding)
      </Link>
    </div>
  );
}
