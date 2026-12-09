"use client";

import { useActionState } from "react";
import { changePasswordAction } from "@/lib/actions/settings";

type State = { error: string } | { success: string } | null;

export default function ChangePasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, formAction, isPending] = useActionState<State, FormData>(async (_prev, formData) => {
    return (await changePasswordAction(formData)) ?? null;
  }, null);

  return (
    <form action={formAction} className="mt-4 grid gap-3 sm:grid-cols-2">
      {hasPassword && (
        <div className="sm:col-span-2">
          <label className="text-xs font-bold text-ink-soft">Contraseña actual</label>
          <input name="currentPassword" type="password" required className="input mt-1" />
        </div>
      )}
      <div>
        <label className="text-xs font-bold text-ink-soft">Nueva contraseña</label>
        <input
          name="newPassword"
          type="password"
          required
          minLength={8}
          placeholder="Mínimo 8 caracteres"
          className="input mt-1"
        />
      </div>
      <div>
        <label className="text-xs font-bold text-ink-soft">Confirmar nueva contraseña</label>
        <input name="confirmPassword" type="password" required minLength={8} className="input mt-1" />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <button type="submit" disabled={isPending} className="btn-primary self-start">
          {isPending ? "Guardando..." : hasPassword ? "Cambiar contraseña" : "Crear contraseña"}
        </button>
        {state && "error" in state && (
          <p className="text-sm font-semibold text-berry-text">{state.error}</p>
        )}
        {state && "success" in state && (
          <p className="text-sm font-semibold text-mint-text">{state.success}</p>
        )}
      </div>
    </form>
  );
}
