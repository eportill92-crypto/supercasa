export const dynamic = "force-dynamic";

import { getHousehold } from "@/lib/actions/household";
import { requireUserId } from "@/lib/session";
import HouseholdSettings from "@/components/HouseholdSettings";

export default async function FamiliaPage() {
  const [household, userId] = await Promise.all([getHousehold(), requireUserId()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-logo text-3xl font-bold">Cuenta familiar</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {household
            ? "Lista de compra, plan semanal, recetas y productos se comparten con el resto de tu hogar."
            : "Crea una cuenta familiar o únete con un código para compartir tu lista de compra, plan semanal y recetas con el resto de tu hogar."}
        </p>
      </div>

      <section className="card">
        <HouseholdSettings household={household} currentUserId={userId} />
      </section>
    </div>
  );
}
