export const dynamic = "force-dynamic";

import Link from "next/link";
import { getHousehold } from "@/lib/actions/household";
import JoinHouseholdPrompt from "@/components/JoinHouseholdPrompt";

export default async function UnirsePage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const household = await getHousehold();

  if (household) {
    return (
      <div className="card flex flex-col items-center gap-3 text-center">
        <h1 className="font-logo text-2xl font-bold">Ya tienes una cuenta familiar</h1>
        <p className="text-sm text-ink-soft">
          Perteneces a &quot;{household.name}&quot;. Sal de ella en Cuenta familiar si quieres unirte a otra.
        </p>
        <Link href="/familia" className="btn-primary">
          Ir a Cuenta familiar
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4">
      <div>
        <h1 className="font-logo text-2xl font-bold">Unirte a una cuenta familiar</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Lo que ya tenías tú solo (lista, plan semanal, recetas) se junta con el resto del hogar.
        </p>
      </div>
      <JoinHouseholdPrompt initialCode={code ?? ""} />
    </div>
  );
}
