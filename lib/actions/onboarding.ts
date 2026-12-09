"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { listStores } from "@/lib/actions/stores";

export async function isOnboardingComplete(): Promise<boolean> {
  const userId = await requireUserId();
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { onboardingCompletedAt: true } });
  return !!user?.onboardingCompletedAt;
}

export async function getOnboardingStores() {
  return listStores();
}

export async function saveHouseholdSize(formData: FormData) {
  const userId = await requireUserId();
  const householdSize = Number(formData.get("householdSize") ?? 0);
  if (householdSize > 0) {
    await prisma.user.update({ where: { id: userId }, data: { householdSize } });
  }
}

// Se llama al terminar o saltarse /bienvenida — de ahí en adelante no se vuelve a mostrar
// sola (queda el link "Volver a configurar" en Ajustes para quien quiera repasarla).
export async function completeOnboarding() {
  const userId = await requireUserId();
  await prisma.user.update({ where: { id: userId }, data: { onboardingCompletedAt: new Date() } });
  revalidatePath("/");
  redirect("/");
}
