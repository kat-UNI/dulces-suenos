import { auth } from "@/lib/auth";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "AUTH" }, { status: 401 });
  const { productId } = await req.json();
  if (typeof productId !== "string") return NextResponse.json({ error: "INVALID" }, { status: 400 });
  const where = and(eq(favorites.userId, session.user.id), eq(favorites.productId, productId));
  const [f] = await db.select().from(favorites).where(where).limit(1);
  if (f) await db.delete(favorites).where(where); else await db.insert(favorites).values({ userId: session.user.id, productId });
  return NextResponse.json({ ok: true, favorite: !f });
}
