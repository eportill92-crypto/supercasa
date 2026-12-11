"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { isPersonalityTag } from "@/lib/personality-tags";
import { isTastelistCoverColor } from "@/lib/tastelist-colors";

export async function getMyProfile() {
  const userId = await requireUserId();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      bio: true,
      personalityTags: true,
      customTags: true,
      profileColor: true,
      profileSlug: true,
    },
  });
  return user;
}

export async function updateProfileDetails(formData: FormData) {
  const userId = await requireUserId();

  const bio = String(formData.get("bio") ?? "").trim() || null;
  const profileColorRaw = String(formData.get("profileColor") ?? "brand");
  const profileColor = isTastelistCoverColor(profileColorRaw) ? profileColorRaw : "brand";

  const personalityTags = formData.getAll("personalityTags").map(String).filter(isPersonalityTag);
  const customTags = String(formData.get("customTags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);

  const total = personalityTags.length + customTags.length;
  if (total > 0 && (total < 3 || total > 5)) {
    throw new Error("Elige entre 3 y 5 tags en total (predefinidos + propios), o ninguno todavía");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { bio, profileColor, personalityTags, customTags },
  });

  revalidatePath("/mi-perfil");
}

// Vista previa sin sesión — solo para el Open Graph del link al compartirlo. El perfil
// siempre es público por link (no hay interruptor privado/público, a diferencia de las
// Tastelists): cualquier cuenta tiene un profileSlug y puede previsualizarse.
export async function getProfilePreview(slug: string) {
  const user = await prisma.user.findUnique({
    where: { profileSlug: slug },
    select: { name: true, email: true, bio: true, profileColor: true },
  });
  if (!user) return null;

  return {
    name: user.name ?? user.email.split("@")[0],
    bio: user.bio,
    profileColor: user.profileColor,
  };
}

export async function getProfileDetail(slug: string) {
  const viewerId = await requireUserId();
  const user = await prisma.user.findUnique({
    where: { profileSlug: slug },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      personalityTags: true,
      customTags: true,
      profileColor: true,
      tastelists: {
        where: { visibility: "publica" },
        orderBy: { updatedAt: "desc" },
        select: {
          shareSlug: true,
          name: true,
          coverEmoji: true,
          coverColor: true,
          _count: { select: { items: true, followers: true } },
        },
      },
    },
  });
  if (!user) return null;

  return {
    isMe: user.id === viewerId,
    name: user.name ?? user.email.split("@")[0],
    email: user.email,
    bio: user.bio,
    personalityTags: user.personalityTags,
    customTags: user.customTags,
    profileColor: user.profileColor,
    publicTastelists: user.tastelists.map((t) => ({
      shareSlug: t.shareSlug,
      name: t.name,
      coverEmoji: t.coverEmoji,
      coverColor: t.coverColor,
      itemCount: t._count.items,
      followerCount: t._count.followers,
    })),
  };
}
