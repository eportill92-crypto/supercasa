export const dynamic = "force-dynamic";

import Link from "next/link";
import { getProfile, updateProfileAction, hasLacomerCredentials } from "@/lib/actions/settings";
import { logoutAction } from "@/lib/actions/auth";

export default async function MiPerfilPage() {
  const [profile, { configured }] = await Promise.all([getProfile(), hasLacomerCredentials()]);
  const initial = (profile.name || profile.email || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-logo text-3xl font-bold">Mi perfil</h1>
        <p className="mt-1 text-sm text-ink-soft">Tu nombre y los datos básicos de tu cuenta.</p>
      </div>

      <section className="card flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand text-2xl font-extrabold text-white">
          {initial}
        </div>
        <div>
          <div className="font-logo text-xl font-bold">{profile.name || "Tu cuenta"}</div>
          <p className="text-sm text-ink-soft">
            Miembro desde el{" "}
            {new Date(profile.createdAt).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <section className="card">
          <h2 className="font-logo text-lg font-bold">Datos de la cuenta</h2>
          <form action={updateProfileAction} className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-ink-soft">Nombre</label>
              <input name="name" defaultValue={profile.name ?? ""} className="input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft">Correo</label>
              <input value={profile.email} disabled readOnly className="input mt-1 bg-black/5 text-ink-soft" />
            </div>
            <p className="text-xs text-ink-soft sm:col-span-2">
              🔒 Tu correo es con el que inicias sesión y no se puede cambiar aquí.
            </p>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-primary">
                Guardar cambios
              </button>
            </div>
          </form>
        </section>

        <section className="card flex flex-col divide-y divide-black/5 !p-0">
          <Link href="/mis-supers" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">🏬</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Mis súpers</span>
              <span className="block text-xs text-ink-soft">{configured ? "La Comer conectada" : "Sin conectar"}</span>
            </span>
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
          <Link href="/ajustes" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">⚙️</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Ajustes</span>
              <span className="block text-xs text-ink-soft">Pago, dirección y contraseña</span>
            </span>
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
          <Link href="/pedidos" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">📋</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Mis pedidos</span>
              <span className="block text-xs text-ink-soft">Historial y repetir pedidos</span>
            </span>
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
        </section>
      </div>

      <form action={logoutAction}>
        <button type="submit" className="text-sm font-bold text-berry-text">
          ← Cerrar sesión
        </button>
      </form>
    </div>
  );
}
