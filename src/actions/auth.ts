"use server";
import { db } from "@/db";
import { users } from "@/db/schema";
import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validators";
import { eq } from "drizzle-orm";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { headers } from "next/headers";

export async function registerAction(_: any, formData: FormData) {
  const raw = { name: formData.get("name"), email: formData.get("email"), password: formData.get("password") };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const existing = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  if (existing[0]) return { error: "Este correo ya está registrado." };
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await db.insert(users).values({ name: parsed.data.name, email: parsed.data.email, passwordHash, role: "customer" });
  return { ok: true };
}

export async function loginAction(_: any, formData: FormData) {
  try {
    const headersList = headers();
    const host = headersList.get("x-forwarded-host") || headersList.get("host") || "localhost:3000";
    const proto = (headersList.get("x-forwarded-proto") || "http").split(",")[0];
    const rawCallback = String(formData.get("callbackUrl") || "/cuenta/perfil");
    const callbackPath = rawCallback.startsWith("/") && !rawCallback.startsWith("//") ? rawCallback : "/cuenta/perfil";
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: `${proto}://${host}${callbackPath}`,
    });
  } catch (e) {
    if (e instanceof AuthError) return { error: "Correo o contraseña incorrectos." };
    throw e;
  }
  return { ok: true };
}
