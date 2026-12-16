"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export type FollowActionStatus = "none" | "pending" | "accepted";

// Seguir a alguien: si su cuenta es pública, queda "accepted" de inmediato; si es privada
// (User.isPrivate), queda "pending" hasta que esa persona la apruebe (ver
// approveFollowRequest) — regla explícita del usuario, no un valor por default inventado.
export async function followUser(targetUserId: string): Promise<{ status: FollowActionStatus }> {
  const viewerId = await requireUserId();
  if (viewerId === targetUserId) throw new Error("No puedes seguirte a ti mismo");

  const target = await prisma.user.findUniqueOrThrow({
    where: { id: targetUserId },
    select: { isPrivate: true, profileSlug: true },
  });
  const status: FollowActionStatus = target.isPrivate ? "pending" : "accepted";

  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: viewerId, followingId: targetUserId } },
    update: { status },
    create: { followerId: viewerId, followingId: targetUserId, status },
  });

  revalidatePath(`/perfil/${target.profileSlug}`);
  revalidatePath("/solicitudes");
  return { status };
}

export async function unfollowUser(targetUserId: string) {
  const viewerId = await requireUserId();
  await prisma.follow.deleteMany({ where: { followerId: viewerId, followingId: targetUserId } });

  const target = await prisma.user.findUnique({ where: { id: targetUserId }, select: { profileSlug: true } });
  if (target) revalidatePath(`/perfil/${target.profileSlug}`);
}

export type PendingFollowRequest = {
  followId: string;
  id: string;
  name: string | null;
  email: string;
  profileColor: string;
  profileSlug: string;
};

// Solicitudes de seguimiento pendientes de aprobar (cuenta privada) — ver lib/actions/profile.ts
// para cómo se gana ese estado "pending" y cómo se gatea el contenido mientras tanto.
export async function listPendingFollowRequests(): Promise<PendingFollowRequest[]> {
  const userId = await requireUserId();
  const requests = await prisma.follow.findMany({
    where: { followingId: userId, status: "pending" },
    include: { follower: { select: { id: true, name: true, email: true, profileColor: true, profileSlug: true } } },
    orderBy: { createdAt: "desc" },
  });
  return requests.map((r) => ({ followId: r.id, ...r.follower }));
}

export async function approveFollowRequest(formData: FormData) {
  const userId = await requireUserId();
  const followId = String(formData.get("followId") ?? "");
  await prisma.follow.updateMany({ where: { id: followId, followingId: userId }, data: { status: "accepted" } });
  revalidatePath("/solicitudes");
}

export async function rejectFollowRequest(formData: FormData) {
  const userId = await requireUserId();
  const followId = String(formData.get("followId") ?? "");
  await prisma.follow.deleteMany({ where: { id: followId, followingId: userId } });
  revalidatePath("/solicitudes");
}

export type UserSearchResult = {
  id: string;
  name: string | null;
  email: string;
  profileColor: string;
  profileSlug: string;
  publicTastelistCount: number;
};

// Buscador de personas (por nombre o correo) — una de las dos formas de descubrimiento que
// pidió el usuario, junto con compartir el link del perfil directamente.
export async function searchUsers(query: string): Promise<UserSearchResult[]> {
  const viewerId = await requireUserId();
  const q = query.trim();
  if (q.length < 2) return [];

  const users = await prisma.user.findMany({
    where: {
      id: { not: viewerId },
      OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }],
    },
    select: {
      id: true,
      name: true,
      email: true,
      profileColor: true,
      profileSlug: true,
      _count: { select: { tastelists: { where: { visibility: "publica" } } } },
    },
    take: 10,
    orderBy: { name: "asc" },
  });
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    profileColor: u.profileColor,
    profileSlug: u.profileSlug,
    publicTastelistCount: u._count.tastelists,
  }));
}

export async function setMyPrivacy(formData: FormData) {
  const userId = await requireUserId();
  const isPrivate = formData.get("isPrivate") === "on";
  await prisma.user.update({ where: { id: userId }, data: { isPrivate } });
  revalidatePath("/mi-perfil");
}
