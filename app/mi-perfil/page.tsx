export const dynamic = "force-dynamic";

import Link from "next/link";
import { getProfile, updateProfileAction, hasLacomerCredentials } from "@/lib/actions/settings";
import { getMyProfile } from "@/lib/actions/profile";
import { listPendingFollowRequests } from "@/lib/actions/follows";
import { logoutAction } from "@/lib/actions/auth";
import Avatar from "@/components/Avatar";
import CopyLinkButton from "@/components/CopyLinkButton";
import ProfileTagsForm from "@/components/ProfileTagsForm";
import PrivacyToggle from "@/components/PrivacyToggle";
import UsernameForm from "@/components/UsernameForm";

export default async function MiPerfilPage() {
  const [profile, { configured }, myProfile, pendingRequests] = await Promise.all([
    getProfile(),
    hasLacomerCredentials(),
    getMyProfile(),
    listPendingFollowRequests(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-logo text-3xl font-bold">Mi perfil</h1>
        <p className="mt-1 text-sm text-ink-soft">Tu nombre y los datos básicos de tu cuenta.</p>
      </div>

      <section className="card flex flex-wrap items-center gap-4">
        <Avatar name={profile.name} email={profile.email} color={myProfile.profileColor} size="md" className="!h-16 !w-16 !text-2xl" />
        <div className="flex-1">
          <div className="font-logo text-xl font-bold">{profile.name || "Tu cuenta"}</div>
          <p className="text-sm text-ink-soft">
            Miembro desde el{" "}
            {new Date(profile.createdAt).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <CopyLinkButton path={`/perfil/${myProfile.profileSlug}`} label="Copiar link de mi perfil" />
        <Link href={`/perfil/${myProfile.profileSlug}`} className="btn-primary">
          Ver mi perfil público
        </Link>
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
          <div className="mt-4 border-t border-black/5 pt-4">
            <label className="text-xs font-bold text-ink-soft">Nombre de usuario</label>
            <div className="mt-1.5">
              <UsernameForm initialUsername={myProfile.profileSlug} />
            </div>
          </div>
        </section>

        <section className="card lg:col-span-2">
          <h2 className="font-logo text-lg font-bold">Bio y tags de personalidad</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Aparecen en la lista familiar, como autor de tus Tastelists, y en tu perfil público. Los tags predefinidos
            también mejoran tus recomendaciones de recetas.
          </p>
          <div className="mt-3">
            <ProfileTagsForm
              bio={myProfile.bio}
              profileColor={myProfile.profileColor}
              personalityTags={myProfile.personalityTags}
              customTags={myProfile.customTags}
            />
          </div>
        </section>

        <section className="card lg:col-span-2">
          <h2 className="font-logo text-lg font-bold">Privacidad</h2>
          <div className="mt-3">
            <PrivacyToggle initialIsPrivate={myProfile.isPrivate} />
          </div>
        </section>

        <section className="card flex flex-col divide-y divide-black/5 !p-0">
          <Link href="/personas" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">🔎</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Buscar personas</span>
              <span className="block text-xs text-ink-soft">Sigue a quien quieras</span>
            </span>
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
          <Link href="/solicitudes" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">👋</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Solicitudes de seguimiento</span>
              <span className="block text-xs text-ink-soft">Quién quiere seguirte</span>
            </span>
            {pendingRequests.length > 0 && (
              <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-extrabold text-white">
                {pendingRequests.length}
              </span>
            )}
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
          <Link href="/mis-supers" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">🏬</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Mis súpers</span>
              <span className="block text-xs text-ink-soft">{configured ? "La Comer conectada" : "Sin conectar"}</span>
            </span>
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
          <Link href="/familia" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">🏠</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Cuenta familiar</span>
              <span className="block text-xs text-ink-soft">Comparte tu súper con tu hogar</span>
            </span>
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
          <Link href="/direccion-y-pago" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">📍</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Dirección y pago</span>
              <span className="block text-xs text-ink-soft">Entrega, forma de pago y pedido automático</span>
            </span>
            <span aria-hidden className="text-ink-soft">›</span>
          </Link>
          <Link href="/seguridad" className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xl">🔒</span>
            <span className="flex-1">
              <span className="block font-bold text-ink">Contraseña y seguridad</span>
              <span className="block text-xs text-ink-soft">Cómo inicias sesión</span>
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
