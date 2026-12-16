export const dynamic = "force-dynamic";

import UserSearch from "@/components/UserSearch";

export default function PersonasPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-logo text-3xl font-bold">Buscar personas</h1>
        <p className="mt-1 text-sm text-ink-soft">Encuentra a alguien por nombre o correo y síguelo.</p>
      </div>

      <section className="card">
        <UserSearch />
      </section>
    </div>
  );
}
