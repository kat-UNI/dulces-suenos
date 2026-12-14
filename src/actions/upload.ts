"use server";
import { put } from "@vercel/blob";
import { auth } from "@/lib/auth";

export async function uploadImageAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") return { error: "No autorizado" };
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { error: "No se seleccionó archivo" };
  if (!file.type.startsWith("image/")) return { error: "El archivo debe ser una imagen" };
  if (file.size > 5 * 1024 * 1024) return { error: "La imagen debe ser menor a 5MB" };
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { error: "BLOB_READ_WRITE_TOKEN no configurado" };
  const blob = await put(`productos/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-]/g,"_")}`, file, { access: "public" });
  return { url: blob.url };
}
