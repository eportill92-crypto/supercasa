export const dynamic = "force-dynamic";

import Image from "next/image";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-12">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full">
          <Image src="/icon.png" alt="" width={56} height={56} />
        </div>
        <h1 className="mt-3 text-2xl font-logo font-bold lowercase">supercasa</h1>
        <p className="mt-1 text-sm text-ink-soft">Inicia sesión para pedir, planear y cocinar.</p>
      </div>
      <div className="card">
        <LoginForm callbackUrl={params.callbackUrl ?? "/"} />
      </div>
      <p className="text-center text-sm text-ink-soft">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-bold text-brand underline">
          Regístrate
        </Link>
      </p>
    </div>
  );
}
