import { db } from "@/db";
import { products, productImages, productVariants } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { slugs } = await req.json();
  if (!Array.isArray(slugs)) return NextResponse.json({ error: "INVALID" }, { status: 400 });
  const rows = await db.select().from(products).where(inArray(products.slug, slugs));
  const allImages = await db.select().from(productImages);
  const allVariants = await db.select().from(productVariants);
  return NextResponse.json({
    products: rows.map((p) => ({
      ...p,
      images: allImages.filter((i) => i.productId === p.id).sort((a, b) => a.sortOrder - b.sortOrder),
      variants: allVariants.filter((v) => v.productId === p.id),
    })),
  });
}
