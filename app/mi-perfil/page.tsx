export const dynamic = "force-dynamic";

import { getProfile, updateProfileAction } from "@/lib/actions/settings";

export default async function MiPerfilPage() {
  const profile = await getProfile();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-3xl">👤 Mi perfil</h1>
        <p className="mt-1 text-sm text-ink-soft">Tu nombre y los datos básicos de tu cuenta.</p>
      </div>

      <section className="card">
        <form action={updateProfileAction} className="grid gap-3 sm:grid-cols-2">
          <input name="name" defaultValue={profile.name ?? ""} placeholder="Tu nombre" className="input" />
          <input value={profile.email} disabled readOnly className="input bg-black/5 text-ink-soft" />
          <p className="text-xs text-ink-soft sm:col-span-2">
            El correo es tu identificador de inicio de sesión y no se puede cambiar aquí. Miembro
            desde {new Date(profile.createdAt).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}.
          </p>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary">
              Guardar nombre
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
