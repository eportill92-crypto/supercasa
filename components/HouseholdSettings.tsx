"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import {
  createHousehold,
  joinHousehold,
  renameHousehold,
  leaveHousehold,
  removeMember,
  setHouseholdType,
  type HouseholdInfo,
} from "@/lib/actions/household";
import { HOUSEHOLD_TYPES, type HouseholdType } from "@/lib/household-types";
import { personalityTagEmoji, personalityTagLabel } from "@/lib/personality-tags";
import Avatar from "./Avatar";

type FormState = { error: string } | { success: true } | null;

const TYPE_LABEL: Record<HouseholdType, string> = {
  familia: "Familia",
  roommies: "Roommies",
  pareja: "Pareja",
  otro: "Otro",
};

const TYPE_ICON_PATH: Record<HouseholdType, string> = {
  familia: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-3 0-6 1.5-6 4v2h12v-2c0-2.5-3-4-6-4Zm7-7.5a3 3 0 0 1 0 5.9M19.5 20H21v-2c0-2-1.6-3.5-3.8-3.9",
  roommies: "M4 11.5 12 4l8 7.5M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9",
  pareja:
    "M12 20s-7-4.35-9.5-8.5C.9 9.2 2.6 6 5.8 6 7.6 6 9.1 7 10 8.4 10.9 7 12.4 6 14.2 6c3.2 0 4.9 3.2 3.3 6.5C19.5 15.65 12 20 12 20Z",
  otro: "M12 0c.6 4.6 2 7.4 5 9-3 1.6-4.4 4.4-5 9-.6-4.6-2-7.4-5-9 3-1.6 4.4-4.4 5-9Z",
};

function TypeIcon({ type, className }: { type: HouseholdType; className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={TYPE_ICON_PATH[type]} />
    </svg>
  );
}

export default function HouseholdSettings({
  household,
  currentUserId,
}: {
  household: HouseholdInfo | null;
  currentUserId: string;
}) {
  if (!household) return <NoHousehold />;
  return <HasHousehold household={household} currentUserId={currentUserId} />;
}

function NoHousehold() {
  const [createState, createFormAction, creating] = useActionState<FormState, FormData>(
    async (_prev, fd) => (await createHousehold(fd)) ?? null,
    null
  );
  const [joinState, joinFormAction, joining] = useActionState<FormState, FormData>(
    async (_prev, fd) => (await joinHousehold(fd)) ?? null,
    null
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <form action={createFormAction} className="flex flex-col gap-2 rounded-2xl bg-black/[0.03] p-4">
        <label className="text-xs font-bold text-ink-soft">Crear una cuenta familiar</label>
        <input name="name" placeholder="Ej. Casa Pérez" className="input" />
        <div className="grid grid-cols-2 gap-2">
          {HOUSEHOLD_TYPES.map((t, i) => (
            <label
              key={t}
              className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-black/10 bg-white px-2 py-3 text-xs font-bold text-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white"
            >
              <input type="radio" name="type" value={t} defaultChecked={i === 0} className="sr-only" />
              <TypeIcon type={t} />
              {TYPE_LABEL[t]}
            </label>
          ))}
        </div>
        <button type="submit" disabled={creating} className="btn-primary self-start">
          {creating ? "Creando..." : "Crear"}
        </button>
        {createState && "error" in createState && (
          <p className="text-sm font-semibold text-berry-text">{createState.error}</p>
        )}
      </form>

      <form action={joinFormAction} className="flex flex-col gap-2 rounded-2xl bg-black/[0.03] p-4">
        <label className="text-xs font-bold text-ink-soft">Unirme con un código</label>
        <input name="inviteCode" placeholder="Código de invitación" className="input" />
        <button type="submit" disabled={joining} className="btn-primary self-start">
          {joining ? "Uniendo..." : "Unirme"}
        </button>
        {joinState && "error" in joinState && (
          <p className="text-sm font-semibold text-berry-text">{joinState.error}</p>
        )}
      </form>
    </div>
  );
}

function HasHousehold({ household, currentUserId }: { household: HouseholdInfo; currentUserId: string }) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [renameState, renameFormAction, renaming] = useActionState<FormState, FormData>(async (_prev, fd) => {
    try {
      await renameHousehold(fd);
      return null;
    } catch (e) {
      return { error: e instanceof Error ? e.message : "No se pudo cambiar el nombre" };
    }
  }, null);
  const [isLeaving, startLeave] = useTransition();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [isSettingType, startSetType] = useTransition();
  const [typeError, setTypeError] = useState<string | null>(null);

  const isCreator = household.createdBy === currentUserId;

  function handleSetType(type: HouseholdType) {
    if (type === household.type) return;
    setTypeError(null);
    startSetType(async () => {
      const fd = new FormData();
      fd.set("type", type);
      const result = await setHouseholdType(fd);
      if (result && "error" in result) setTypeError(result.error);
    });
  }

  async function handleRemove(memberId: string) {
    if (!confirm("¿Quitar a esta persona de la cuenta familiar?")) return;
    setRemovingId(memberId);
    setRemoveError(null);
    const result = await removeMember(memberId);
    setRemovingId(null);
    if (result && "error" in result) setRemoveError(result.error);
  }

  function handleLeave() {
    if (!confirm("¿Salir de esta cuenta familiar? Lo que ya compartiste se queda con el resto.")) return;
    startLeave(() => leaveHousehold());
  }

  return (
    <div className="flex flex-col gap-4">
      <form action={renameFormAction} className="flex flex-wrap items-end gap-2">
        <div>
          <label className="text-xs font-bold text-ink-soft">Nombre</label>
          <input name="name" defaultValue={household.name} className="input mt-1" />
        </div>
        <button type="submit" disabled={renaming} className="btn-secondary">
          {renaming ? "Guardando..." : "Guardar nombre"}
        </button>
        {renameState && "error" in renameState && (
          <p className="w-full text-sm font-semibold text-berry-text">{renameState.error}</p>
        )}
      </form>

      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-bold text-ink-soft">¿Qué tipo de hogar es?</p>
        <div className="grid grid-cols-2 gap-2 sm:w-fit sm:grid-cols-4">
          {HOUSEHOLD_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              disabled={!isCreator || isSettingType}
              onClick={() => handleSetType(t)}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 px-2 py-3 text-xs font-bold disabled:opacity-60 ${
                household.type === t ? "border-ink bg-ink text-white" : "border-black/10 bg-white text-ink"
              }`}
            >
              <TypeIcon type={t} />
              {TYPE_LABEL[t]}
            </button>
          ))}
        </div>
        {!isCreator && (
          <p className="text-xs text-ink-soft">Solo quien creó la cuenta puede cambiar el tipo.</p>
        )}
        {household.type === "familia" ? (
          <p className="text-xs text-ink-soft">En cuentas &quot;Familia&quot; solo quien la creó confirma pedidos.</p>
        ) : (
          <p className="text-xs text-ink-soft">Cualquier integrante puede confirmar pedidos.</p>
        )}
        {typeError && <p className="text-sm font-semibold text-berry-text">{typeError}</p>}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl p-4" style={{ background: "#2a1422" }}>
        <div>
          <p className="text-xs font-bold text-white/60">Invita a alguien</p>
          <p className="break-all font-mono text-lg font-bold text-white">{household.inviteCode}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            className="flex-1 rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark"
            onClick={async () => {
              await navigator.clipboard.writeText(household.inviteCode);
              setCopied("code");
              setTimeout(() => setCopied(null), 1500);
            }}
          >
            {copied === "code" ? "Copiado" : "Copiar código"}
          </button>
          <button
            type="button"
            className="flex-1 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-ink"
            onClick={async () => {
              await navigator.clipboard.writeText(`${window.location.origin}/unirse?code=${household.inviteCode}`);
              setCopied("link");
              setTimeout(() => setCopied(null), 1500);
            }}
          >
            {copied === "link" ? "Copiado" : "Compartir link"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-bold text-ink-soft">Miembros</p>
        {household.members.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between gap-3 rounded-2xl bg-black/[0.03] px-4 py-2 text-sm"
          >
            <Link href={`/perfil/${m.profileSlug}`} className="flex items-center gap-2">
              <Avatar name={m.name} email={m.email} color={m.profileColor} size="sm" />
              <span className="font-bold">
                {m.name ?? m.email}
                {m.id === household.createdBy && (
                  <span className="ml-2 rounded-full bg-mint-light px-2 py-0.5 text-[10px] font-extrabold uppercase text-mint-text">
                    Admin
                  </span>
                )}
                {m.personalityTags[0] && (
                  <span className="ml-2 text-xs font-normal text-ink-soft">
                    {personalityTagEmoji(m.personalityTags[0])} {personalityTagLabel(m.personalityTags[0])}
                  </span>
                )}
              </span>
            </Link>
            {isCreator && m.id !== currentUserId && (
              <button
                type="button"
                className="text-xs font-bold text-berry-text underline disabled:opacity-50"
                disabled={removingId === m.id}
                onClick={() => handleRemove(m.id)}
              >
                Quitar
              </button>
            )}
          </div>
        ))}
        {removeError && <p className="text-sm font-semibold text-berry-text">{removeError}</p>}
      </div>

      <button
        type="button"
        onClick={handleLeave}
        disabled={isLeaving}
        className="self-start text-sm font-bold text-berry-text underline disabled:opacity-50"
      >
        {isLeaving ? "Saliendo..." : "Salir de la cuenta familiar"}
      </button>
    </div>
  );
}
