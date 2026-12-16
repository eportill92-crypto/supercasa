export const dynamic = "force-dynamic";

import Link from "next/link";
import { getProfile } from "@/lib/actions/settings";
import ChangePasswordForm from "@/components/ChangePasswordForm";

export default async function SeguridadPage() {
  const profile = await getProfile();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-logo text-3xl font-bold">Contraseña y seguridad</h1>
        <p className="mt-1 text-sm text-ink-soft">Cómo inicias sesión en tu cuenta.</p>
      </div>

      <section className="card max-w-xl">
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

      <Link href="/bienvenida" className="text-center text-sm font-bold text-ink-soft underline">
        🔄 Volver a configurar mi casa
      </Link>
    </div>
  );
}
