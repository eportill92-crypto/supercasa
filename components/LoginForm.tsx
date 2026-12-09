"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, loginWithGoogleAction } from "@/lib/actions/auth";

type State = { error: string } | null;

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, isPending] = useActionState<State, FormData>(async (_prev, formData) => {
    return (await loginAction(formData)) ?? null;
  }, null);

  return (
    <div className="flex flex-col gap-4">
      <form action={formAction} className="flex flex-col gap-3">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <div>
          <label className="text-xs font-bold text-ink-soft">Correo</label>
          <input name="email" type="email" required placeholder="nombre@correo.com" className="input mt-1" />
        </div>
        <div>
          <label className="text-xs font-bold text-ink-soft">Contraseña</label>
          <input name="password" type="password" required placeholder="Tu contraseña" className="input mt-1" />
        </div>
        <Link href="/recuperar-contrasena" className="self-end text-xs font-bold text-brand underline">
          ¿Olvidaste tu contraseña?
        </Link>
        <button type="submit" disabled={isPending} className="btn-primary">
          {isPending ? "Entrando..." : "Entrar"}
        </button>
        {state?.error && <p className="text-sm font-semibold text-berry-text">{state.error}</p>}
      </form>

      <div className="flex items-center gap-2 text-xs text-ink-soft">
        <div className="h-px flex-1 bg-black/10" />
        o
        <div className="h-px flex-1 bg-black/10" />
      </div>

      <form action={loginWithGoogleAction}>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <button type="submit" className="btn-secondary w-full">
          Continuar con Google
        </button>
      </form>
    </div>
  );
}
