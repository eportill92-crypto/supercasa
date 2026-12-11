"use client";

import { useActionState } from "react";
import { registerAction, loginWithGoogleAction } from "@/lib/actions/auth";

type State = { error: string } | null;

export default function RegisterForm({ callbackUrl = "/" }: { callbackUrl?: string }) {
  const [state, formAction, isPending] = useActionState<State, FormData>(async (_prev, formData) => {
    return (await registerAction(formData)) ?? null;
  }, null);

  return (
    <div className="flex flex-col gap-4">
      <form action={formAction} className="flex flex-col gap-3">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <div>
          <label className="text-xs font-bold text-ink-soft">Tu nombre (opcional)</label>
          <input name="name" placeholder="Cómo te llamamos" className="input mt-1" />
        </div>
        <div>
          <label className="text-xs font-bold text-ink-soft">Correo</label>
          <input name="email" type="email" required placeholder="nombre@correo.com" className="input mt-1" />
        </div>
        <div>
          <label className="text-xs font-bold text-ink-soft">Contraseña</label>
          <input name="password" type="password" required minLength={8} placeholder="Mínimo 8 caracteres" className="input mt-1" />
        </div>
        <button type="submit" disabled={isPending} className="btn-primary">
          {isPending ? "Creando cuenta..." : "Crear cuenta"}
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
