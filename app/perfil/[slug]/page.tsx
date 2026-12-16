export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { getProfileDetail, getProfilePreview } from "@/lib/actions/profile";
import { TASTELIST_COVER_COLORS, isTastelistCoverColor } from "@/lib/tastelist-colors";
import { personalityTagEmoji, personalityTagLabel } from "@/lib/personality-tags";
import Avatar from "@/components/Avatar";
import TastelistCover from "@/components/TastelistCover";
import CopyLinkButton from "@/components/CopyLinkButton";
import FollowButton from "@/components/FollowButton";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const preview = await getProfilePreview(slug);
  if (!preview) return { title: "Perfil · SuperCasa" };

  const bg = TASTELIST_COVER_COLORS[isTastelistCoverColor(preview.profileColor) ? preview.profileColor : "brand"];
  const title = `${preview.name} · SuperCasa`;
  const description = preview.bio ?? `El perfil de ${preview.name} en SuperCasa.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "profile" },
    other: { "theme-color": bg },
  };
}

export default async function ProfilePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    const preview = await getProfilePreview(slug);
    return (
      <div className="card mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
        <Avatar name={preview?.name ?? null} email="" color={preview?.profileColor} size="md" className="!h-20 !w-20 !text-3xl" />
        <h1 className="font-logo text-xl font-bold">{preview?.name ?? "Este perfil"}</h1>
        {preview?.bio && <p className="text-sm text-ink-soft">{preview.bio}</p>}
        <p className="text-sm text-ink-soft">Inicia sesión o regístrate para verlo.</p>
        <Link href={`/login?callbackUrl=/perfil/${slug}`} className="btn-primary">
          Iniciar sesión
        </Link>
        <Link href={`/registro?callbackUrl=/perfil/${slug}`} className="text-sm font-bold text-brand-text underline">
          Crear cuenta
        </Link>
      </div>
    );
  }

  const profile = await getProfileDetail(slug);
  if (!profile) {
    return <div className="card mx-auto max-w-sm text-center text-sm text-ink-soft">No encontramos este perfil.</div>;
  }

  return (
    <div className="flex flex-col gap-6 pb-20">
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={profile.name} email={profile.email} color={profile.profileColor} size="md" className="!h-20 !w-20 !text-3xl" />
        <div className="flex-1">
          <h1 className="flex items-center gap-2 font-logo text-3xl font-bold">
            {profile.name}
            {profile.isPrivate && <span className="text-sm font-normal text-ink-soft">🔒 Privada</span>}
          </h1>
          <div className="mt-1 flex items-center gap-3 text-sm font-bold text-ink-soft">
            <span>{profile.followerCount} seguidores</span>
            <span>{profile.followingCount} siguiendo</span>
          </div>
          {profile.canViewContent ? (
            <>
              {profile.bio && <p className="mt-1 max-w-lg text-sm text-ink-soft">{profile.bio}</p>}
              {(profile.personalityTags.length > 0 || profile.customTags.length > 0) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.personalityTags.map((t) => (
                    <span key={t} className="badge-grape">
                      {personalityTagEmoji(t)} {personalityTagLabel(t)}
                    </span>
                  ))}
                  {profile.customTags.map((t) => (
                    <span key={t} className="badge-grape">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="mt-1 text-sm text-ink-soft">Síguela para ver su bio y sus Tastelists.</p>
          )}
        </div>
        {profile.isMe ? (
          <div className="flex shrink-0 items-center gap-2">
            <CopyLinkButton path={`/perfil/${slug}`} />
            <Link href="/mi-perfil" className="btn-primary">
              Editar perfil
            </Link>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <CopyLinkButton path={`/perfil/${slug}`} />
            <FollowButton targetUserId={profile.id} initialStatus={profile.followStatus === "self" ? "none" : profile.followStatus} />
          </div>
        )}
      </div>

      {profile.canViewContent && (
        <section>
          <h2 className="mb-2 font-logo text-lg font-bold">Tastelists públicas</h2>
          {profile.publicTastelists.length === 0 ? (
            <p className="text-sm text-ink-soft">
              {profile.isMe ? "Aún no tienes ninguna Tastelist pública." : "Todavía no tiene Tastelists públicas."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {profile.publicTastelists.map((t) => (
                <Link
                  key={t.shareSlug}
                  href={`/tastelists/${t.shareSlug}`}
                  className="card flex flex-col items-center gap-2 text-center transition hover:-translate-y-0.5"
                >
                  <TastelistCover emoji={t.coverEmoji} color={t.coverColor} size="md" />
                  <div>
                    <div className="text-sm font-bold leading-tight">{t.name}</div>
                    <div className="text-xs text-ink-soft">
                      {t.itemCount} receta{t.itemCount === 1 ? "" : "s"} · {t.followerCount} siguiendo
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
