"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { searchUsers, type UserSearchResult } from "@/lib/actions/follows";
import Avatar from "./Avatar";

export default function UserSearch() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<UserSearchResult[] | null>(null);
  const [isPending, startTransition] = useTransition();

  function search() {
    if (text.trim().length < 2) {
      setResults(null);
      return;
    }
    startTransition(async () => {
      setResults(await searchUsers(text));
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value);
        }}
        onKeyDown={(e) => e.key === "Enter" && search()}
        onBlur={search}
        placeholder="Nombre o correo…"
        className="input w-full"
      />
      <button type="button" disabled={isPending} onClick={search} className="btn-primary self-start">
        {isPending ? "Buscando..." : "Buscar"}
      </button>

      {results && (
        <div className="flex flex-col divide-y divide-black/5">
          {results.length === 0 ? (
            <p className="py-3 text-sm text-ink-soft">No encontramos a nadie con ese nombre o correo.</p>
          ) : (
            results.map((u) => (
              <Link key={u.id} href={`/perfil/${u.profileSlug}`} className="flex items-center gap-3 py-3">
                <Avatar name={u.name} email={u.email} color={u.profileColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{u.name ?? u.email.split("@")[0]}</div>
                  <div className="truncate text-xs text-ink-soft">{u.email}</div>
                </div>
                <span aria-hidden className="text-ink-soft">
                  ›
                </span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
