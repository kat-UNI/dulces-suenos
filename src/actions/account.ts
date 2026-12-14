"use server";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/db";
import { babies, addresses, favorites } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { addressSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";


export async function logoutAction() { await signOut({ redirectTo: "/" }); }

export async function addBabyAction(_: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "No autenticado" };
  const name = String(formData.get("name") || "");
  const birthDate = String(formData.get("birthDate") || "") || null;
  const sex = String(formData.get("sex") || "") || null;
  if (name.length < 2) return { error: "Nombre requerido" };
  await db.insert(babies).values({ userId: session.user.id, name, birthDate: birthDate as any, sex });
  revalidatePath("/cuenta/perfil");
  return { ok: true };
}

export async function deleteBabyAction(formData: FormData) {
  const session = await auth(); if (!session?.user?.id) return;
  const id = String(formData.get("id"));
  await db.delete(babies).where(and(eq(babies.id, id), eq(babies.userId, session.user.id)));
  revalidatePath("/cuenta/perfil");
}

export async function addAddressAction(_: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "No autenticado" };
  const raw = Object.fromEntries(formData.entries());
  const parsed = addressSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  if (formData.get("isDefault") === "on") {
    await db.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, session.user.id));
  }
  await db.insert(addresses).values({ userId: session.user.id, ...parsed.data, reference: parsed.data.reference || null, isDefault: formData.get("isDefault") === "on" });
  revalidatePath("/cuenta/perfil");
  return { ok: true };
}

export async function deleteAddressAction(formData: FormData) {
  const session = await auth(); if (!session?.user?.id) return;
  const id = String(formData.get("id"));
  await db.delete(addresses).where(and(eq(addresses.id, id), eq(addresses.userId, session.user.id)));
  revalidatePath("/cuenta/perfil");
}

export async function toggleFavoriteAction(productId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "AUTH" };
  const existing = await db.select().from(favorites).where(and(eq(favorites.userId, session.user.id), eq(favorites.productId, productId))).limit(1);
  if (existing[0]) await db.delete(favorites).where(and(eq(favorites.userId, session.user.id), eq(favorites.productId, productId)));
  else await db.insert(favorites).values({ userId: session.user.id, productId });
  revalidatePath("/cuenta/favoritos");
  return { ok: true, fav: !existing[0] };
}
