"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { requireScope, scopeFilter, scopeCreateData } from "@/lib/household-scope";
import { isTastelistCoverColor, randomTastelistCoverColor } from "@/lib/tastelist-colors";

// ¿Puede este usuario ver el contenido de la Tastelist (recetas incluidas), sin ser el autor?
// privada = nadie más; link/publica = cualquiera con cuenta en SuperCasa que llegue al link
// exacto. Esto es justo lo que permite "agregar ingredientes a mi lista" desde una Tastelist
// ajena, aunque esas recetas sean privadas de ese autor — el acceso lo da la Tastelist, no la
// receta en sí, y no se vuelven visibles en ningún otro lado (su Recetario sigue siendo suyo).
function canView(tastelist: { userId: string; visibility: string }, viewerUserId: string) {
  if (tastelist.userId === viewerUserId) return true;
  return tastelist.visibility === "link" || tastelist.visibility === "publica";
}

export async function createTastelist(formData: FormData) {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim() || "Mi Tastelist";
  const description = String(formData.get("description") ?? "").trim() || null;

  const tastelist = await prisma.tastelist.create({
    data: { userId, name, description, coverColor: randomTastelistCoverColor() },
  });

  revalidatePath("/tastelists");
  redirect(`/tastelists/${tastelist.shareSlug}`);
}

export async function listMyTastelists() {
  const userId = await requireUserId();
  const [owned, following] = await Promise.all([
    prisma.tastelist.findMany({
      where: { userId },
      include: { _count: { select: { items: true, followers: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.tastelistFollow.findMany({
      where: { userId },
      include: {
        tastelist: {
          include: {
            user: { select: { name: true, email: true, profileSlug: true, profileColor: true } },
            _count: { select: { items: true } },
          },
        },
      },
      orderBy: { followedAt: "desc" },
    }),
  ]);

  return { owned, following: following.map((f) => f.tastelist) };
}

// Preview sin sesión — solo lo que hace falta para el Open Graph del link al compartirlo
// (WhatsApp, redes). Nunca expone las recetas. Una Tastelist privada no tiene preview: no hay
// nada que mostrar si nadie más debería poder verla.
export async function getTastelistPreview(slug: string) {
  const tastelist = await prisma.tastelist.findUnique({
    where: { shareSlug: slug },
    select: {
      name: true,
      description: true,
      coverEmoji: true,
      coverColor: true,
      visibility: true,
      user: { select: { name: true, email: true } },
    },
  });
  if (!tastelist || tastelist.visibility === "privada") return null;

  return {
    name: tastelist.name,
    description: tastelist.description,
    coverEmoji: tastelist.coverEmoji,
    coverColor: tastelist.coverColor,
    authorName: tastelist.user.name ?? tastelist.user.email.split("@")[0],
  };
}

export type TastelistDetail = Awaited<ReturnType<typeof getTastelistDetail>>;

export async function getTastelistDetail(slug: string) {
  const userId = await requireUserId();
  const tastelist = await prisma.tastelist.findUnique({
    where: { shareSlug: slug },
    include: {
      user: { select: { id: true, name: true, email: true, profileSlug: true, profileColor: true } },
      items: {
        orderBy: { position: "asc" },
        include: { recipe: { include: { recipeCategory: true } } },
      },
      _count: { select: { followers: true } },
    },
  });
  if (!tastelist || !canView(tastelist, userId)) return null;

  const isOwner = tastelist.userId === userId;
  const isFollowing = isOwner
    ? false
    : !!(await prisma.tastelistFollow.findUnique({ where: { tastelistId_userId: { tastelistId: tastelist.id, userId } } }));

  return {
    id: tastelist.id,
    name: tastelist.name,
    description: tastelist.description,
    coverEmoji: tastelist.coverEmoji,
    coverColor: tastelist.coverColor,
    visibility: tastelist.visibility,
    shareSlug: tastelist.shareSlug,
    authorId: tastelist.user.id,
    authorName: tastelist.user.name ?? tastelist.user.email.split("@")[0],
    authorProfileSlug: tastelist.user.profileSlug,
    authorProfileColor: tastelist.user.profileColor,
    followerCount: tastelist._count.followers,
    isOwner,
    isFollowing,
    items: tastelist.items.map((item) => ({
      id: item.id,
      recipeId: item.recipeId,
      name: item.recipe.name,
      servings: item.recipe.servings,
      categoryName: item.recipe.recipeCategory?.name ?? null,
      categoryEmoji: item.recipe.recipeCategory?.emoji ?? null,
      position: item.position,
    })),
  };
}

async function requireOwnedTastelist(tastelistId: string, userId: string) {
  const tastelist = await prisma.tastelist.findUnique({ where: { id: tastelistId } });
  if (!tastelist || tastelist.userId !== userId) throw new Error("No puedes editar esta Tastelist");
  return tastelist;
}

export async function updateTastelistDetails(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  await requireOwnedTastelist(id, userId);

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const coverEmoji = String(formData.get("coverEmoji") ?? "").trim() || "🍽️";
  const coverColor = String(formData.get("coverColor") ?? "brand");
  if (!name) throw new Error("El nombre no puede estar vacío");

  const tastelist = await prisma.tastelist.update({
    where: { id },
    data: {
      name,
      description,
      coverEmoji,
      coverColor: isTastelistCoverColor(coverColor) ? coverColor : "brand",
    },
  });

  revalidatePath(`/tastelists/${tastelist.shareSlug}`);
  revalidatePath("/tastelists");
}

export async function setTastelistVisibility(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  const visibility = String(formData.get("visibility") ?? "privada");
  if (!["privada", "link", "publica"].includes(visibility)) throw new Error("Visibilidad inválida");

  await requireOwnedTastelist(id, userId);
  const tastelist = await prisma.tastelist.update({ where: { id }, data: { visibility } });

  revalidatePath(`/tastelists/${tastelist.shareSlug}`);
}

export async function deleteTastelist(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  await requireOwnedTastelist(id, userId);

  await prisma.tastelist.delete({ where: { id } });
  revalidatePath("/tastelists");
  redirect("/tastelists");
}

export async function addRecipeToTastelist(formData: FormData) {
  const userId = await requireUserId();
  const tastelistId = String(formData.get("tastelistId") ?? "");
  const recipeId = String(formData.get("recipeId") ?? "");
  const tastelist = await requireOwnedTastelist(tastelistId, userId);

  const existing = await prisma.tastelistItem.findUnique({
    where: { tastelistId_recipeId: { tastelistId, recipeId } },
  });
  if (existing) return;

  const last = await prisma.tastelistItem.findFirst({ where: { tastelistId }, orderBy: { position: "desc" } });
  await prisma.tastelistItem.create({ data: { tastelistId, recipeId, position: (last?.position ?? -1) + 1 } });

  revalidatePath(`/tastelists/${tastelist.shareSlug}`);
}

export async function removeTastelistItem(formData: FormData) {
  const userId = await requireUserId();
  const itemId = String(formData.get("itemId") ?? "");

  const item = await prisma.tastelistItem.findUnique({ where: { id: itemId }, include: { tastelist: true } });
  if (!item || item.tastelist.userId !== userId) throw new Error("No puedes editar esta Tastelist");

  await prisma.tastelistItem.delete({ where: { id: itemId } });
  revalidatePath(`/tastelists/${item.tastelist.shareSlug}`);
}

export async function moveTastelistItem(formData: FormData) {
  const userId = await requireUserId();
  const itemId = String(formData.get("itemId") ?? "");
  const direction = String(formData.get("direction") ?? "");

  const item = await prisma.tastelistItem.findUnique({ where: { id: itemId }, include: { tastelist: true } });
  if (!item || item.tastelist.userId !== userId) throw new Error("No puedes editar esta Tastelist");

  const neighbor = await prisma.tastelistItem.findFirst({
    where: {
      tastelistId: item.tastelistId,
      position: direction === "up" ? { lt: item.position } : { gt: item.position },
    },
    orderBy: { position: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbor) return;

  await prisma.$transaction([
    prisma.tastelistItem.update({ where: { id: item.id }, data: { position: neighbor.position } }),
    prisma.tastelistItem.update({ where: { id: neighbor.id }, data: { position: item.position } }),
  ]);

  revalidatePath(`/tastelists/${item.tastelist.shareSlug}`);
}

export async function followTastelist(tastelistId: string) {
  const userId = await requireUserId();
  const tastelist = await prisma.tastelist.findUniqueOrThrow({ where: { id: tastelistId } });
  if (!canView(tastelist, userId)) throw new Error("No puedes seguir esta Tastelist");
  if (tastelist.userId === userId) return;

  await prisma.tastelistFollow.upsert({
    where: { tastelistId_userId: { tastelistId, userId } },
    update: {},
    create: { tastelistId, userId },
  });
  revalidatePath(`/tastelists/${tastelist.shareSlug}`);
  revalidatePath("/tastelists");
}

export async function unfollowTastelist(tastelistId: string) {
  const userId = await requireUserId();
  await prisma.tastelistFollow.deleteMany({ where: { tastelistId, userId } });

  const tastelist = await prisma.tastelist.findUnique({ where: { id: tastelistId } });
  if (tastelist) revalidatePath(`/tastelists/${tastelist.shareSlug}`);
  revalidatePath("/tastelists");
}

// Ids de receta que aparecen en alguna Tastelist que sigo — para el filtro "Tastelists" del
// modal "¿Qué cenan?" (ver WhatToEatModal).
export async function getFollowedTastelistRecipeIds(): Promise<string[]> {
  const userId = await requireUserId();
  const items = await prisma.tastelistItem.findMany({
    where: { tastelist: { followers: { some: { userId } } } },
    select: { recipeId: true },
  });
  return [...new Set(items.map((i) => i.recipeId))];
}

// Agrega a mi lista lo que me falte de una receta vista desde una Tastelist — puede ser una
// receta privada de alguien más; el acceso ya se validó al abrir esa Tastelist (ver
// getTastelistDetail). Lo que cuenta aquí es MI despensa y MI lista, nunca las del autor.
export async function addRecipeIngredientsToMyList(recipeId: string) {
  const scope = await requireScope();

  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId }, include: { ingredients: true } });
  if (!recipe) throw new Error("Receta no encontrada");

  const pantryItems = await prisma.pantryItem.findMany({ where: { product: scopeFilter(scope) }, include: { product: true } });
  const pantryByName = new Map(pantryItems.map((p) => [p.product.name, p.quantity]));

  let added = 0;
  for (const ing of recipe.ingredients) {
    const have = pantryByName.get(ing.name) ?? 0;
    if (have >= ing.quantity) continue;

    const needed = Math.round((ing.quantity - have) * 100) / 100;
    let product = await prisma.product.findFirst({ where: { ...scopeFilter(scope), name: ing.name } });
    if (!product) {
      product = await prisma.product.create({ data: { ...scopeCreateData(scope), name: ing.name, unit: ing.unit } });
    }
    await prisma.shoppingListItem.create({ data: { ...scopeCreateData(scope), productId: product.id, quantity: needed } });
    added += 1;
  }

  revalidatePath("/lista-compra");
  return { added };
}
