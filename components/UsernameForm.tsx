"use client";

import { useState, useTransition } from "react";
import { setUsername } from "@/lib/actions/profile";
import { isValidUsername, normalizeUsername } from "@/lib/username";

export default function UsernameForm({
  initialUsername,
  onSaved,
}: {
  initialUsername: string;
  onSaved?: (username: string) => void;
}) {
  const [value, setValue] = useState(initialUsername);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function submit() {
    setError(null);
    setMessage(null);
    const normalized = normalizeUsername(value);
    if (!isValidUsername(normalized)) {
      setError("Usa entre 3 y 20 caracteres: minúsculas, números y guion bajo (_)");
      return;
    }
    const fd = new FormData();
    fd.set("username", normalized);
    startTransition(async () => {
      try {
        await setUsername(fd);
        setValue(normalized);
        setMessage("Guardado. 🎉");
        onSaved?.(normalized);
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo guardar");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="font-bold text-ink-soft">@</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.toLowerCase())}
          maxLength={20}
          placeholder="tu_usuario"
          className="input flex-1"
        />
        <button type="button" disabled={isPending} onClick={submit} className="btn-primary shrink-0">
          {isPending ? "Guardando..." : "Guardar"}
        </button>
      </div>
      <p className="text-xs text-ink-soft">
        Minúsculas, números y guion bajo (_). Es único — nadie más lo puede tener — y lo puedes cambiar cuando quieras.
      </p>
      {error && <p className="text-sm font-semibold text-berry-text">{error}</p>}
      {message && <p className="text-sm font-semibold text-mint-text">{message}</p>}
    </div>
  );
}
