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
import { getHousehold } from "@/lib/actions/household";
import { requireUserId } from "@/lib/session";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import HouseholdSettings from "@/components/HouseholdSettings";

export default async function AjustesPage() {
  const [address, autoOrderEnabled, preferredPaymentMethod, profile, household, userId] = await Promise.all([
    getDefaultAddress(),
    getAutoOrderEnabled(),
    getPreferredPaymentMethod(),
    getProfile(),
    getHousehold(),
    requireUserId(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-logo text-3xl font-bold">Ajustes</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Dirección de entrega, forma de pago, pedido automático y contraseña.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-6">
          <section className="card">
            <h2 className="flex items-center gap-3 font-logo text-lg font-bold text-ink">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">🏠</span>
              Cuenta familiar
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              {household
                ? "Lista de compra, plan semanal, recetas y productos se comparten con el resto de tu hogar."
                : "Crea una cuenta familiar o únete con un código para compartir tu lista de compra, plan semanal y recetas con el resto de tu hogar."}
            </p>
            <div className="mt-4">
              <HouseholdSettings household={household} currentUserId={userId} />
            </div>
          </section>

          <section className="card">
            <h2 className="flex items-center gap-3 font-logo text-lg font-bold text-ink">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">💳</span>
              Pago contra entrega
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Así el repartidor trae la terminal correcta (o nada, si es en efectivo). Nunca
              guardamos datos de tarjeta.
            </p>
            <form action={setPreferredPaymentMethod} className="mt-4 flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <label
                    key={m.value}
                    className="flex items-center gap-3 rounded-2xl border-2 border-black/10 px-4 py-3 text-sm font-bold has-[:checked]:border-brand has-[:checked]:bg-brand-light/40"
                  >
                    <input
                      type="radio"
                      name="preferredPaymentMethod"
                      value={m.value}
                      defaultChecked={preferredPaymentMethod === m.value}
                      className="h-4 w-4 accent-brand"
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
            <h2 className="flex items-center gap-3 font-logo text-lg font-bold text-ink">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">🔄</span>
              Pedido automático
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              El botón &quot;Pedir en La Comer&quot; de tu lista siempre es manual. Si activas
              esto, revisamos tu lista cada día y pedimos lo que falte.
            </p>
            {household && household.createdBy !== userId && (
              <p className="mt-2 rounded-2xl bg-black/[0.03] p-3 text-xs font-semibold text-ink-soft">
                Tu cuenta es familiar — el pedido automático lo controla quien creó la cuenta
                familiar, no este interruptor.
              </p>
            )}
            <form action={setAutoOrderEnabled} className="mt-4 flex flex-col gap-3">
              <label className="flex items-start gap-3 rounded-2xl bg-black/[0.03] px-4 py-3 text-sm font-bold">
                <input
                  type="checkbox"
                  name="autoOrderEnabled"
                  defaultChecked={autoOrderEnabled}
                  className="mt-0.5 h-4 w-4 accent-brand"
                />
                <span>
                  Pedir lo que falte, todos los días
                  <span className="block text-xs font-normal text-ink-soft">
                    Necesitas tu súper conectado y tu dirección guardada.
                  </span>
                </span>
              </label>
              <button type="submit" className="btn-primary self-start">
                Guardar
              </button>
            </form>
          </section>

          <section className="card">
            <h2 className="flex items-center gap-3 font-logo text-lg font-bold text-ink">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">🔒</span>
              Contraseña
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              {profile.hasPassword
                ? "Cambia la contraseña con la que entras usando tu correo."
                : "Tu cuenta solo inicia sesión con Google todavía. Crea una contraseña si también quieres poder entrar con correo y contraseña."}
            </p>
            <ChangePasswordForm hasPassword={profile.hasPassword} />
          </section>
        </div>

        <section className="card">
          <h2 className="flex items-center gap-3 font-logo text-lg font-bold text-ink">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-text">📍</span>
            Dirección de entrega
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            La usamos para llenar el pedido automático y la entrega contra pago.
          </p>
          <form action={saveDeliveryAddress} className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-ink-soft">Calle</label>
              <input name="street" required defaultValue={address?.street} placeholder="Ej. Av. Insurgentes Sur" className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft">Número exterior</label>
              <input name="extNumber" defaultValue={address?.extNumber ?? ""} placeholder="123" className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft">Número interior (opcional)</label>
              <input name="intNumber" defaultValue={address?.intNumber ?? ""} placeholder="4B" className="input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-ink-soft">Colonia</label>
              <input name="neighborhood" defaultValue={address?.neighborhood ?? ""} className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft">Ciudad o alcaldía</label>
              <input name="city" required defaultValue={address?.city} className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft">Estado</label>
              <input name="state" required defaultValue={address?.state} className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft">Código postal</label>
              <input name="zip" required defaultValue={address?.zip} placeholder="00000" className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft">Teléfono de contacto</label>
              <input name="phone" defaultValue={address?.phone ?? ""} placeholder="55 0000 0000" className="input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-primary">
                Guardar dirección
              </button>
            </div>
          </form>
        </section>
      </div>

      <Link href="/bienvenida" className="text-center text-sm font-bold text-ink-soft underline">
        🔄 Volver a configurar mi casa
      </Link>
    </div>
  );
}
