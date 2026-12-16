"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import type { Prisma } from "@prisma/client";
import { isHouseholdType, type HouseholdType } from "@/lib/household-types";

export type { HouseholdType };

export type HouseholdInfo = {
  id: string;
  name: string;
  type: HouseholdType;
  inviteCode: string;
  createdBy: string;
  members: {
    id: string;
    name: string | null;
    email: string;
    profileColor: string;
    profileSlug: string;
    personalityTags: string[];
  }[];
};

export async function getHousehold(): Promise<HouseholdInfo | null> {
  const userId = await requireUserId();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  if (!user.householdId) return null;

  const household = await prisma.household.findUnique({
    where: { id: user.householdId },
    include: {
      members: {
        select: { id: true, name: true, email: true, profileColor: true, profileSlug: true, personalityTags: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!household) return null;

  return {
    id: household.id,
    name: household.name,
    type: isHouseholdType(household.type) ? household.type : "familia",
    inviteCode: household.inviteCode,
    createdBy: household.createdBy,
    members: household.members,
  };
}

// Junta en el hogar todo lo que el usuario ya tenía solo: productos, categorías, recetas,
// lista de compra y plan semanal. Si ya existe algo con el mismo nombre en el hogar (ej.
// "Leche" ya la dio de alta otro miembro), se fusiona en esa fila en vez de duplicarla — todo
// lo que apuntaba a la mía pasa a apuntar a la del hogar.
async function mergeUserDataIntoHousehold(tx: Prisma.TransactionClient, userId: string, householdId: string) {
  const myProductCategories = await tx.productCategory.findMany({ where: { userId, householdId: null } });
  for (const cat of myProductCategories) {
    const existing = await tx.productCategory.findFirst({ where: { householdId, name: cat.name } });
    if (existing) {
      await tx.product.updateMany({ where: { productCategoryId: cat.id }, data: { productCategoryId: existing.id } });
      await tx.productCategory.delete({ where: { id: cat.id } });
    } else {
      await tx.productCategory.update({ where: { id: cat.id }, data: { householdId } });
    }
  }

  const myRecipeCategories = await tx.recipeCategory.findMany({ where: { userId, householdId: null } });
  for (const cat of myRecipeCategories) {
    const existing = await tx.recipeCategory.findFirst({ where: { householdId, name: cat.name } });
    if (existing) {
      await tx.recipe.updateMany({ where: { recipeCategoryId: cat.id }, data: { recipeCategoryId: existing.id } });
      await tx.recipeCategory.delete({ where: { id: cat.id } });
    } else {
      await tx.recipeCategory.update({ where: { id: cat.id }, data: { householdId } });
    }
  }

  const myProducts = await tx.product.findMany({ where: { userId, householdId: null } });
  for (const product of myProducts) {
    const existing = await tx.product.findFirst({ where: { householdId, name: product.name } });
    if (existing) {
      await tx.shoppingListItem.updateMany({ where: { productId: product.id }, data: { productId: existing.id } });
      await tx.orderItem.updateMany({ where: { productId: product.id }, data: { productId: existing.id } });
      await tx.usageEvent.updateMany({ where: { productId: product.id }, data: { productId: existing.id } });

      const myPantryItem = await tx.pantryItem.findUnique({ where: { productId: product.id } });
      if (myPantryItem) {
        const existingPantryItem = await tx.pantryItem.findUnique({ where: { productId: existing.id } });
        if (existingPantryItem) {
          await tx.pantryItem.delete({ where: { id: myPantryItem.id } });
        } else {
          await tx.pantryItem.update({ where: { id: myPantryItem.id }, data: { productId: existing.id } });
        }
      }

      await tx.product.delete({ where: { id: product.id } });
    } else {
      await tx.product.update({ where: { id: product.id }, data: { householdId } });
    }
  }

  // Las recetas no tienen restricción de nombre único — nunca hay que fusionarlas.
  await tx.recipe.updateMany({ where: { userId, householdId: null }, data: { householdId } });

  // Los productId de estas filas ya quedaron apuntando correctamente tras el paso de arriba.
  await tx.shoppingListItem.updateMany({ where: { userId, householdId: null }, data: { householdId } });
  await tx.mealPlanEntry.updateMany({ where: { userId, householdId: null }, data: { householdId } });
}

export async function createHousehold(formData: FormData): Promise<{ error: string } | { success: true }> {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim() || "Mi hogar";
  const typeRaw = String(formData.get("type") ?? "familia");
  const type: HouseholdType = isHouseholdType(typeRaw) ? typeRaw : "familia";

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  if (user.householdId) {
    return { error: "Ya tienes una cuenta familiar — sal de ella primero si quieres crear otra." };
  }

  await prisma.$transaction(async (tx) => {
    const household = await tx.household.create({ data: { name, type, createdBy: userId } });
    await tx.user.update({ where: { id: userId }, data: { householdId: household.id } });
    await mergeUserDataIntoHousehold(tx, userId, household.id);
  });

  revalidatePath("/familia");
  return { success: true };
}

// Solo quien creó el hogar puede cambiar el tipo — decide quién puede confirmar pedidos
// (ver isHouseholdOrderAdmin en lib/household-scope.ts), así que no es un ajuste cualquiera.
export async function setHouseholdType(formData: FormData): Promise<{ error: string } | { success: true }> {
  const userId = await requireUserId();
  const typeRaw = String(formData.get("type") ?? "");
  if (!isHouseholdType(typeRaw)) return { error: "Tipo de hogar inválido" };

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  if (!user.householdId) return { error: "No tienes una cuenta familiar" };

  const household = await prisma.household.findUniqueOrThrow({ where: { id: user.householdId } });
  if (household.createdBy !== userId) {
    return { error: "Solo quien creó la cuenta familiar puede cambiar el tipo de hogar" };
  }

  await prisma.household.update({ where: { id: user.householdId }, data: { type: typeRaw } });
  revalidatePath("/familia");
  return { success: true };
}

export async function joinHousehold(formData: FormData): Promise<{ error: string } | { success: true }> {
  const userId = await requireUserId();
  const inviteCode = String(formData.get("inviteCode") ?? "").trim();
  if (!inviteCode) return { error: "Ingresa un código de invitación" };

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  if (user.householdId) {
    return { error: "Ya tienes una cuenta familiar — sal de ella primero si quieres unirte a otra." };
  }

  const household = await prisma.household.findUnique({ where: { inviteCode } });
  if (!household) return { error: "Ese código no es válido" };

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { householdId: household.id } });
    await mergeUserDataIntoHousehold(tx, userId, household.id);
  });

  revalidatePath("/familia");
  return { success: true };
}

export async function renameHousehold(formData: FormData) {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("El nombre no puede estar vacío");

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  if (!user.householdId) throw new Error("No tienes una cuenta familiar");

  await prisma.household.update({ where: { id: user.householdId }, data: { name } });
  revalidatePath("/familia");
}

// Lo que ya era del hogar (productos, lista, plan semanal, recetas) se queda compartido con
// el resto — no se "desreparte" al salir, igual que no se reparte al entrar un miembro nuevo
// más que lo que él mismo traía.
export async function leaveHousehold() {
  const userId = await requireUserId();
  await prisma.user.update({ where: { id: userId }, data: { householdId: null } });
  revalidatePath("/familia");
}

// Solo quien creó el hogar puede quitar a alguien más (no hay roles/permisos más allá de
// esto todavía). El miembro quitado se vuelve cuenta independiente — lo que ya era del hogar
// se queda compartido con el resto, igual que al salir uno mismo.
export async function removeMember(memberId: string): Promise<{ error: string } | { success: true }> {
  const userId = await requireUserId();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { householdId: true } });
  if (!user.householdId) return { error: "No tienes una cuenta familiar" };

  const household = await prisma.household.findUniqueOrThrow({ where: { id: user.householdId } });
  if (household.createdBy !== userId) {
    return { error: "Solo quien creó la cuenta familiar puede quitar miembros" };
  }
  if (memberId === userId) return { error: "Usa 'Salir' para ti mismo" };

  const member = await prisma.user.findUnique({ where: { id: memberId } });
  if (!member || member.householdId !== user.householdId) {
    return { error: "Ese usuario no es miembro de tu hogar" };
  }

  await prisma.user.update({ where: { id: memberId }, data: { householdId: null } });
  revalidatePath("/familia");
  return { success: true };
}
