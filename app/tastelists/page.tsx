export const dynamic = "force-dynamic";

import Link from "next/link";
import { listMyTastelists, createTastelist } from "@/lib/actions/tastelists";
import TastelistCover from "@/components/TastelistCover";
import Avatar from "@/components/Avatar";

export default async function TastelistsPage() {
  const { owned, following } = await listMyTastelists();

  return (
    <div className="flex flex-col gap-8 pb-20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-logo text-3xl font-bold">Tastelists</h1>
          <p className="mt-1 max-w-lg text-sm text-ink-soft">
            Colecciones de recetas, como una playlist — crea la tuya, compártela, o sigue las de
            otros.
          </p>
        </div>
        <details className="inline-block">
          <summary className="cursor-pointer list-none rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white">
            + Crear Tastelist
          </summary>
          <form action={createTastelist} className="card mt-2 flex flex-col gap-2 !p-4">
            <input name="name" required placeholder="Nombre" className="input" />
            <textarea name="description" placeholder="Descripción (opcional)" rows={2} className="input" />
            <button type="submit" className="btn-primary self-start">
              Crear
            </button>
          </form>
        </details>
      </div>

      <section>
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-ink-soft">Mis Tastelists</h2>
        {owned.length === 0 ? (
          <p className="text-sm text-ink-soft">Aún no has creado ninguna.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {owned.map((t) => (
              <Link
                key={t.id}
                href={`/tastelists/${t.shareSlug}`}
                className="card flex flex-col items-start gap-2 !p-4 transition hover:-translate-y-0.5"
              >
                <TastelistCover emoji={t.coverEmoji} color={t.coverColor} />
                <span className="font-bold text-ink">{t.name}</span>
                <span className="text-xs text-ink-soft">
                  {t._count.items} receta{t._count.items === 1 ? "" : "s"}
                  {t._count.followers > 0 && ` · ${t._count.followers} siguiendo`}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {following.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-ink-soft">Que sigo</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {following.map((t) => (
              <div key={t.id} className="card flex flex-col items-start gap-2 !p-4">
                <Link href={`/tastelists/${t.shareSlug}`} className="flex flex-col items-start gap-2 transition hover:-translate-y-0.5">
                  <TastelistCover emoji={t.coverEmoji} color={t.coverColor} />
                  <span className="font-bold text-ink">{t.name}</span>
                  <span className="text-xs text-ink-soft">
                    {t._count.items} receta{t._count.items === 1 ? "" : "s"}
                  </span>
                </Link>
                <Link href={`/perfil/${t.user.profileSlug}`} className="flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                  <Avatar name={t.user.name} email={t.user.email} color={t.user.profileColor} size="xs" />
                  {t.user.name ?? t.user.email.split("@")[0]}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
