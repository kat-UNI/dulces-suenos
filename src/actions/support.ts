"use server";
import { db } from "@/db";
import { supportTickets } from "@/db/schema";
import { supportSchema } from "@/lib/validators";

export async function submitTicketAction(_: any, formData: FormData) {
  const parsed = supportSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  await db.insert(supportTickets).values(parsed.data);
  return { ok: true };
}
