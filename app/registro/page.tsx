export const dynamic = "force-dynamic";

import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";
import { ChispaLogo, Sparkle } from "@/components/ChispaLogo";

export default async function RegistroPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  return (
    <div className="mx-auto grid max-w-5xl gap-0 py-4 lg:grid-cols-2 lg:gap-10 lg:py-10">
      <div className="relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-[#2a1422] p-10 lg:flex">
        <div className="flex items-start justify-between">
          <ChispaLogo className="h-10 w-10 text-[#b48bea]" monochrome />
          <Sparkle className="h-7 w-7 text-[#b7d1ea]" />
        </div>
        <div className="relative">
          <Sparkle className="pointer-events-none absolute -right-6 -bottom-10 h-56 w-56 text-[#5b2366]" />
          <h2 className="relative font-logo text-4xl font-bold leading-[1.1] text-white">
            Tu súper, <span className="text-[#b7d1ea]">bajo control.</span>
          </h2>
          <p className="relative mt-3 max-w-xs text-sm text-[#d9c9ec]">
            Planeación semanal, recetario y pedidos automáticos para tu súper.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-2 py-6 sm:px-6 lg:justify-center lg:px-0 lg:py-0">
        <div className="text-center lg:hidden">
          <ChispaLogo className="mx-auto h-11 w-11 text-brand" />
        </div>
        <div className="text-center lg:text-left">
          <h1 className="font-logo text-3xl font-bold">Crea tu cuenta</h1>
          <p className="mt-1 text-sm text-ink-soft">Planea tu semana, guarda tus recetas y pide el súper solo.</p>
        </div>
        <div className="card">
          <RegisterForm callbackUrl={callbackUrl} />
        </div>
        <p className="text-center text-sm text-ink-soft lg:text-left">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-bold text-brand underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
