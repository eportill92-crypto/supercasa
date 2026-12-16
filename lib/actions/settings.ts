"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/crypto";
import { requireUserId } from "@/lib/session";
import { isPaymentMethod, type PaymentMethod } from "@/lib/payment-methods";

export async function getProfile() {
  const userId = await requireUserId();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, passwordHash: true, createdAt: true },
  });
  if (!user) throw new Error("Usuario no encontrado");
  return {
    name: user.name,
    email: user.email,
    hasPassword: !!user.passwordHash,
    createdAt: user.createdAt,
  };
}

export async function updateProfileAction(formData: FormData) {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim();
  await prisma.user.update({ where: { id: userId }, data: { name: name || null } });
  revalidatePath("/mi-perfil");
}

export type ChangePasswordResult = { error: string } | { success: string };

// Si el usuario ya tiene contraseña (login por correo/contraseña), hay que confirmar la actual
// antes de cambiarla. Si no tiene (entró siempre con Google), se le permite crear una primera
// contraseña sin pedir "la actual" — así puede además entrar por correo/contraseña si quiere.
export async function changePasswordAction(formData: FormData): Promise<ChangePasswordResult> {
  const userId = await requireUserId();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (newPassword.length < 8) {
    return { error: "La nueva contraseña debe tener al menos 8 caracteres" };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Las contraseñas nuevas no coinciden" };
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (user?.passwordHash) {
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return { error: "Tu contraseña actual no es correcta" };
    }
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  revalidatePath("/seguridad");
  return {
    success: user?.passwordHash
      ? "Contraseña actualizada."
      : "Contraseña creada — ya puedes iniciar sesión con tu correo y esta contraseña, además de Google.",
  };
}

// Multi-súper (ver prisma/store-seeds.ts): por ahora estas tres funciones siguen siendo solo
// para La Comer (es el único súper con automatización real) — resuelven el storeId de
// "lacomer" en vez de tenerlo hardcodeado, para que ya quede sobre el esquema nuevo
// (Credential ahora es una fila por usuario+tienda, no una sola por usuario).
async function lacomerStoreId() {
  const store = await prisma.store.findUnique({ where: { slug: "lacomer" } });
  if (!store) throw new Error("No existe la tienda 'lacomer' — corre el seed de la base de datos");
  return store.id;
}

export async function saveLacomerCredentials(formData: FormData) {
  const userId = await requireUserId();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    throw new Error("Correo y contraseña son obligatorios");
  }

  const storeId = await lacomerStoreId();
  await prisma.credential.upsert({
    where: { userId_storeId: { userId, storeId } },
    update: { emailEnc: encrypt(email), passwordEnc: encrypt(password) },
    create: { userId, storeId, emailEnc: encrypt(email), passwordEnc: encrypt(password) },
  });

  revalidatePath("/mis-supers");
}

export async function clearLacomerCredentials() {
  const userId = await requireUserId();
  const storeId = await lacomerStoreId();
  await prisma.credential.deleteMany({ where: { userId, storeId } });
  revalidatePath("/mis-supers");
}

export async function hasLacomerCredentials(): Promise<{ configured: boolean }> {
  const userId = await requireUserId();
  const storeId = await lacomerStoreId();
  const cred = await prisma.credential.findUnique({ where: { userId_storeId: { userId, storeId } } });
  // No desciframos aquí para no exponer el email completo en una vista de solo lectura.
  return { configured: !!cred };
}

export async function saveDeliveryAddress(formData: FormData) {
  const userId = await requireUserId();
  const street = String(formData.get("street") ?? "").trim();
  const extNumber = String(formData.get("extNumber") ?? "").trim() || null;
  const intNumber = String(formData.get("intNumber") ?? "").trim() || null;
  const neighborhood = String(formData.get("neighborhood") ?? "").trim() || null;
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const zip = String(formData.get("zip") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;

  if (!street || !city || !state || !zip) {
    throw new Error("Calle, ciudad, estado y código postal son obligatorios");
  }

  const existing = await prisma.deliveryAddress.findFirst({ where: { userId, isDefault: true } });

  if (existing) {
    await prisma.deliveryAddress.update({
      where: { id: existing.id },
      data: { street, extNumber, intNumber, neighborhood, city, state, zip, phone },
    });
  } else {
    await prisma.deliveryAddress.create({
      data: { userId, street, extNumber, intNumber, neighborhood, city, state, zip, phone, isDefault: true },
    });
  }

  revalidatePath("/direccion-y-pago");
}

export async function getDefaultAddress() {
  const userId = await requireUserId();
  return prisma.deliveryAddress.findFirst({ where: { userId, isDefault: true } });
}

// Opt-in para el robot programado (cron de GitHub Actions): si está activo, cada corrida
// programada revisa tu lista de compra y pide automáticamente lo que falte. El botón manual
// "Pedir en La Comer" no depende de esto — es una acción explícita tuya cada vez.
export async function getAutoOrderEnabled(): Promise<boolean> {
  const userId = await requireUserId();
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { autoOrderEnabled: true } });
  return user?.autoOrderEnabled ?? false;
}

export async function setAutoOrderEnabled(formData: FormData) {
  const userId = await requireUserId();
  const enabled = formData.get("autoOrderEnabled") === "on";
  await prisma.user.update({ where: { id: userId }, data: { autoOrderEnabled: enabled } });
  revalidatePath("/direccion-y-pago");
}

// Con qué pagar en el checkout de La Comer (Efectivo / Visa-Mastercard / American Express) —
// el sitio le pide al repartidor traer la máquina correcta según esto, así que hace falta
// saberlo de antemano para el pago contra entrega automático.
export async function getPreferredPaymentMethod(): Promise<PaymentMethod> {
  const userId = await requireUserId();
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { preferredPaymentMethod: true } });
  const value = user?.preferredPaymentMethod ?? "efectivo";
  return isPaymentMethod(value) ? value : "efectivo";
}

export async function setPreferredPaymentMethod(formData: FormData) {
  const userId = await requireUserId();
  const value = String(formData.get("preferredPaymentMethod") ?? "");
  if (!isPaymentMethod(value)) {
    throw new Error("Método de pago inválido");
  }
  await prisma.user.update({ where: { id: userId }, data: { preferredPaymentMethod: value } });
  revalidatePath("/direccion-y-pago");
}
