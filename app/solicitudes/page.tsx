export const dynamic = "force-dynamic";

import Link from "next/link";
import { listPendingFollowRequests, approveFollowRequest, rejectFollowRequest } from "@/lib/actions/follows";
import Avatar from "@/components/Avatar";

export default async function SolicitudesPage() {
  const requests = await listPendingFollowRequests();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-logo text-3xl font-bold">Solicitudes de seguimiento</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Tu cuenta es privada para estas personas que quieren seguirte — apruébalas o recházalas.
        </p>
      </div>

      <section className="card flex flex-col divide-y divide-black/5">
        {requests.length === 0 ? (
          <p className="py-3 text-sm text-ink-soft">No tienes solicitudes pendientes.</p>
        ) : (
          requests.map((r) => (
            <div key={r.followId} className="flex items-center gap-3 py-3">
              <Link href={`/perfil/${r.profileSlug}`} className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={r.name} email={r.email} color={r.profileColor} size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{r.name ?? r.email.split("@")[0]}</div>
                  <div className="truncate text-xs text-ink-soft">{r.email}</div>
                </div>
              </Link>
              <div className="flex shrink-0 gap-2">
                <form action={approveFollowRequest}>
                  <input type="hidden" name="followId" value={r.followId} />
                  <button type="submit" className="rounded-full bg-mint px-3 py-1.5 text-xs font-bold text-white">
                    Aceptar
                  </button>
                </form>
                <form action={rejectFollowRequest}>
                  <input type="hidden" name="followId" value={r.followId} />
                  <button type="submit" className="rounded-full border-2 border-black/10 px-3 py-1.5 text-xs font-bold">
                    Rechazar
                  </button>
                </form>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
