export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { getProfileDetail, getProfilePreview } from "@/lib/actions/profile";
import { TASTELIST_COVER_COLORS, isTastelistCoverColor } from "@/lib/tastelist-colors";
import { personalityTagEmoji, personalityTagLabel } from "@/lib/personality-tags";
import Avatar from "@/components/Avatar";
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
      <div className="card flex flex-col items-center gap-3 text-center">
        <Avatar name={profile.name} email={profile.email} color={profile.profileColor} size="md" className="!h-20 !w-20 !text-3xl" />
        <div>
          <h1 className="flex items-center justify-center gap-2 font-logo text-2xl font-bold">
            {profile.name}
            {profile.isPrivate && <span className="text-sm font-normal text-ink-soft">🔒 Privada</span>}
          </h1>
          <p className="text-sm text-ink-soft">@{slug}</p>
        </div>

        {profile.canViewContent ? (
          <>
            {profile.bio && <p className="max-w-sm text-sm text-ink-soft">{profile.bio}</p>}
            {(profile.personalityTags.length > 0 || profile.customTags.length > 0) && (
              <div className="flex flex-wrap justify-center gap-1.5">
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
          <p className="text-sm text-ink-soft">Síguela para ver su bio y sus Tastelists.</p>
        )}

        <div className="flex items-center gap-6 py-1">
          <div>
            <div className="font-logo text-xl font-bold">{profile.followerCount}</div>
            <div className="text-xs text-ink-soft">seguidores</div>
          </div>
          <div>
            <div className="font-logo text-xl font-bold">{profile.followingCount}</div>
            <div className="text-xs text-ink-soft">siguiendo</div>
          </div>
          <div>
            <div className="font-logo text-xl font-bold">{profile.publicTastelists.length}</div>
            <div className="text-xs text-ink-soft">Tastelists</div>
          </div>
        </div>

        {profile.isMe ? (
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/mi-perfil" className="btn-primary">
              Editar perfil
            </Link>
            <CopyLinkButton path={`/perfil/${slug}`} />
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <FollowButton targetUserId={profile.id} initialStatus={profile.followStatus === "self" ? "none" : profile.followStatus} />
            <CopyLinkButton path={`/perfil/${slug}`} />
          </div>
        )}
      </div>

      {profile.canViewContent && (
        <section>
          <h2 className="mb-2 font-logo text-lg font-bold">Sus Tastelists</h2>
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
                  className="relative flex aspect-square flex-col justify-between overflow-hidden rounded-3xl p-4 text-white shadow-md transition hover:-translate-y-0.5"
                  style={{ background: TASTELIST_COVER_COLORS[isTastelistCoverColor(t.coverColor) ? t.coverColor : "brand"] }}
                >
                  <svg width="56" height="56" viewBox="0 0 24 24" fill="currentColor" className="pointer-events-none absolute -bottom-2 -right-2 text-white/15">
                    <path d="M12 0c.6 4.6 2 7.4 5 9-3 1.6-4.4 4.4-5 9-.6-4.6-2-7.4-5-9 3-1.6 4.4-4.4 5-9Z" />
                  </svg>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="relative text-white/80">
                    <path d="M12 0c.6 4.6 2 7.4 5 9-3 1.6-4.4 4.4-5 9-.6-4.6-2-7.4-5-9 3-1.6 4.4-4.4 5-9Z" />
                  </svg>
                  <div className="relative">
                    <div className="text-sm font-bold leading-tight">{t.name}</div>
                    <div className="mt-0.5 text-xs opacity-80">
                      {t.itemCount} receta{t.itemCount === 1 ? "" : "s"} · pública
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
