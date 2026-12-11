export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { getTastelistDetail, getTastelistPreview } from "@/lib/actions/tastelists";
import { listAllRecipes } from "@/lib/actions/recipes";
import { TASTELIST_COVER_COLORS, isTastelistCoverColor } from "@/lib/tastelist-colors";
import TastelistDetailView from "@/components/TastelistDetailView";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const preview = await getTastelistPreview(slug);
  if (!preview) return { title: "Tastelist · SuperCasa" };

  const bg = TASTELIST_COVER_COLORS[isTastelistCoverColor(preview.coverColor) ? preview.coverColor : "brand"];
  const title = `${preview.name} · Tastelist de ${preview.authorName}`;
  const description = preview.description ?? `${preview.coverEmoji} Una Tastelist compartida en SuperCasa.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    other: { "theme-color": bg },
  };
}

export default async function TastelistDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    const preview = await getTastelistPreview(slug);
    return (
      <div className="card mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
        <span className="text-4xl">{preview?.coverEmoji ?? "🍽️"}</span>
        <h1 className="font-logo text-xl font-bold">{preview?.name ?? "Esta Tastelist"}</h1>
        {preview && <p className="text-sm text-ink-soft">de {preview.authorName}</p>}
        <p className="text-sm text-ink-soft">Inicia sesión o regístrate para verla.</p>
        <Link href={`/login?callbackUrl=/tastelists/${slug}`} className="btn-primary">
          Iniciar sesión
        </Link>
        <Link href={`/registro?callbackUrl=/tastelists/${slug}`} className="text-sm font-bold text-brand-text underline">
          Crear cuenta
        </Link>
      </div>
    );
  }

  const detail = await getTastelistDetail(slug);
  if (!detail) {
    return (
      <div className="card mx-auto max-w-sm text-center text-sm text-ink-soft">
        No encontramos esta Tastelist, o es privada.
      </div>
    );
  }

  const myRecipes = detail.isOwner ? await listAllRecipes() : [];
  const existingRecipeIds = new Set(detail.items.map((i) => i.recipeId));
  const addableRecipes = myRecipes
    .filter((r) => !existingRecipeIds.has(r.id))
    .map((r) => ({ id: r.id, name: r.name }));

  return <TastelistDetailView detail={detail} addableRecipes={addableRecipes} />;
}
