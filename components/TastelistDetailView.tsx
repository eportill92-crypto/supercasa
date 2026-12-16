"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Avatar from "./Avatar";
import {
  updateTastelistDetails,
  setTastelistVisibility,
  deleteTastelist,
  addRecipeToTastelist,
  removeTastelistItem,
  moveTastelistItem,
  followTastelist,
  unfollowTastelist,
  addRecipeIngredientsToMyList,
  type TastelistDetail,
} from "@/lib/actions/tastelists";
import TastelistCover from "./TastelistCover";
import { TASTELIST_COVER_COLOR_NAMES } from "@/lib/tastelist-colors";

const VISIBILITY_LABELS: Record<string, string> = {
  privada: "Privada",
  link: "Compartida por link",
  publica: "Pública",
};

export default function TastelistDetailView({
  detail,
  addableRecipes,
}: {
  detail: NonNullable<TastelistDetail>;
  addableRecipes: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [addMessage, setAddMessage] = useState<string | null>(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState(addableRecipes[0]?.id ?? "");

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/tastelists/${detail.shareSlug}` : "";

  function onToggleFollow() {
    startTransition(async () => {
      if (detail.isFollowing) await unfollowTastelist(detail.id);
      else await followTastelist(detail.id);
      router.refresh();
    });
  }

  function onAddIngredients(recipeId: string) {
    setAddMessage(null);
    startTransition(async () => {
      const { added } = await addRecipeIngredientsToMyList(recipeId);
      setAddMessage(added > 0 ? `Se agregaron ${added} ingrediente(s) a tu lista. ✅` : "Ya tenías todo en casa. ✅");
    });
  }

  return (
    <div className="flex flex-col gap-6 pb-20">
      <div className="flex flex-wrap items-start gap-4">
        <TastelistCover emoji={detail.coverEmoji} color={detail.coverColor} size="lg" />
        <div className="flex-1">
          <h1 className="font-logo text-3xl font-bold">{detail.name}</h1>
          {detail.description && <p className="mt-1 text-sm text-ink-soft">{detail.description}</p>}
          <Link href={`/perfil/${detail.authorProfileSlug}`} className="mt-1 flex items-center gap-1.5 text-xs font-bold text-ink-soft">
            <Avatar name={detail.authorName} email="" color={detail.authorProfileColor} size="xs" />
            de {detail.authorName} · {detail.items.length} receta{detail.items.length === 1 ? "" : "s"}
            {detail.followerCount > 0 && ` · ${detail.followerCount} siguiendo`}
          </Link>
          <span className="badge-grape mt-2 inline-block">{VISIBILITY_LABELS[detail.visibility]}</span>
        </div>

        {!detail.isOwner && (
          <button
            type="button"
            disabled={isPending}
            onClick={onToggleFollow}
            className={detail.isFollowing ? "btn-secondary" : "btn-primary"}
          >
            {detail.isFollowing ? "Siguiendo ✓" : "Seguir / Guardar"}
          </button>
        )}
      </div>

      {detail.isOwner && (
        <section className="card flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-ink">Administrar</h2>
            <button type="button" className="text-xs font-bold text-brand-text underline" onClick={() => setEditing((v) => !v)}>
              {editing ? "Cerrar" : "Editar"}
            </button>
          </div>

          {editing && (
            <form action={updateTastelistDetails} className="flex flex-col gap-2">
              <input type="hidden" name="id" value={detail.id} />
              <input name="name" defaultValue={detail.name} required className="input" placeholder="Nombre" />
              <textarea
                name="description"
                defaultValue={detail.description ?? ""}
                rows={2}
                className="input"
                placeholder="Descripción"
              />
              <div className="flex items-center gap-2">
                <input name="coverEmoji" defaultValue={detail.coverEmoji} maxLength={2} className="input w-16 text-center" />
                <select name="coverColor" defaultValue={detail.coverColor} className="input flex-1">
                  {TASTELIST_COVER_COLOR_NAMES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-primary self-start">
                Guardar
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-black/5 pt-3">
            <form action={setTastelistVisibility} className="flex items-center gap-2">
              <input type="hidden" name="id" value={detail.id} />
              <select
                name="visibility"
                defaultValue={detail.visibility}
                onChange={(e) => e.currentTarget.form?.requestSubmit()}
                className="input"
              >
                <option value="privada">Privada</option>
                <option value="link">Compartida por link</option>
                <option value="publica">Pública</option>
              </select>
            </form>
            {detail.visibility !== "privada" && (
              <button
                type="button"
                className="btn-secondary"
                onClick={async () => {
                  await navigator.clipboard.writeText(shareUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? "Copiado" : "Copiar link"}
              </button>
            )}
            <form
              action={deleteTastelist}
              className="ml-auto"
              onSubmit={(e) => {
                if (!confirm("¿Borrar esta Tastelist? No se puede deshacer.")) e.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={detail.id} />
              <button type="submit" className="text-xs font-bold text-berry-text underline">
                Borrar Tastelist
              </button>
            </form>
          </div>
        </section>
      )}

      <section className="flex flex-col divide-y divide-black/5">
        {detail.items.length === 0 && <p className="text-sm text-ink-soft">Aún no tiene recetas.</p>}
        {detail.items.map((item, i) => (
          <div key={item.id} className="flex items-center gap-3 py-3">
            <span className="w-5 shrink-0 text-xs font-bold text-ink-soft">{i + 1}</span>
            <div className="flex-1">
              <Link href={`/recetas/${item.recipeId}`} className="text-sm font-bold hover:underline">
                {item.name}
              </Link>
              <div className="text-xs text-ink-soft">
                {item.categoryEmoji} {item.categoryName ?? "Sin categoría"} · {item.servings} porciones
              </div>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={() => onAddIngredients(item.recipeId)}
              className="shrink-0 text-xs font-bold text-brand-text underline disabled:opacity-50"
            >
              + a mi lista
            </button>
            {detail.isOwner && (
              <div className="flex shrink-0 items-center gap-1">
                <form action={moveTastelistItem}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button type="submit" disabled={i === 0} className="h-7 w-7 rounded-full border-2 border-black/10 text-xs font-bold disabled:opacity-30">
                    ↑
                  </button>
                </form>
                <form action={moveTastelistItem}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={i === detail.items.length - 1}
                    className="h-7 w-7 rounded-full border-2 border-black/10 text-xs font-bold disabled:opacity-30"
                  >
                    ↓
                  </button>
                </form>
                <form action={removeTastelistItem}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <button type="submit" className="text-xs font-semibold text-ink-soft hover:text-berry-text">
                    Quitar
                  </button>
                </form>
              </div>
            )}
          </div>
        ))}
      </section>

      {addMessage && <p className="text-sm font-semibold text-mint-text">{addMessage}</p>}

      {detail.isOwner && addableRecipes.length > 0 && (
        <form action={addRecipeToTastelist} className="card flex flex-wrap items-center gap-2">
          <input type="hidden" name="tastelistId" value={detail.id} />
          <select
            name="recipeId"
            value={selectedRecipeId}
            onChange={(e) => setSelectedRecipeId(e.target.value)}
            className="input flex-1"
          >
            {addableRecipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary">
            + Agregar receta
          </button>
        </form>
      )}
    </div>
  );
}
