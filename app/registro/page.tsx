export const dynamic = "force-dynamic";

import Image from "next/image";
import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";

export default function RegistroPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-12">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full">
          <Image src="/icon.png" alt="" width={56} height={56} />
        </div>
        <h1 className="mt-3 text-2xl font-logo font-bold lowercase">supercasa</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Crea tu cuenta para planear tu semana, guardar tus recetas y pedir el súper solo.
        </p>
      </div>
      <div className="card">
        <RegisterForm />
      </div>
      <p className="text-center text-sm text-ink-soft">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-bold text-mint-text underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
