"use client";

import { useState, useTransition } from "react";
import { submitLandingLead } from "@/lib/actions/leads";

export default function LeadForm() {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  function handleSubmit(formData: FormData) {
    setStatus(null);
    startTransition(async () => {
      const res = await submitLandingLead(formData);
      setStatus(res.ok ? { ok: true, message: "¡Listo! Te contactamos pronto." } : { ok: false, message: res.error });
    });
  }

  if (status?.ok) {
    return (
      <p className="flex items-center gap-2 text-ink">
        <span className="text-2xl">✅</span> {status.message}
      </p>
    );
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="text-xs font-bold text-ink-soft">Tu nombre</label>
        <input name="name" placeholder="Nombre" required className="input mt-1" />
      </div>
      <div className="flex-1">
        <label className="text-xs font-bold text-ink-soft">Tu correo</label>
        <input name="email" type="email" placeholder="nombre@correo.com" required className="input mt-1" />
      </div>
      <div className="flex-1">
        <label className="text-xs font-bold text-ink-soft">Teléfono (opcional)</label>
        <input name="phone" placeholder="55 0000 0000" className="input mt-1" />
      </div>
      <button type="submit" disabled={isPending} className="btn-primary !bg-ink sm:shrink-0">
        {isPending ? "Enviando…" : "Que me contacten"}
      </button>
      {status && !status.ok && <p className="text-xs text-berry-text sm:basis-full">{status.message}</p>}
    </form>
  );
}
