import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { and, eq, ilike, gte, lte, asc, desc, sql } from "drizzle-orm";

export type CatalogFilters = {
  q?: string;
  category?: string;
  age?: string;
  min?: number;
  max?: number;
  color?: string;
  size?: string;
  sort?: string;
};

export async function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.name));
}

export async function getFeaturedProducts() {
  const rows = await db.query.products.findMany({
    where: and(eq(products.isActive, true), eq(products.featured, true)),
    with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] }, variants: true, category: true },
    limit: 8,
  });
  return rows;
}

export async function getProducts(filters: CatalogFilters) {
  const conditions = [eq(products.isActive, true)];
  if (filters.q) conditions.push(ilike(products.name, `%${filters.q}%`));
  if (filters.age) conditions.push(eq(products.ageRange, filters.age));
  if (filters.min !== undefined) conditions.push(gte(products.basePrice, String(filters.min)));
  if (filters.max !== undefined) conditions.push(lte(products.basePrice, String(filters.max)));

  // category slug filter
  if (filters.category) {
    const [cat] = await db.select().from(categories).where(eq(categories.slug, filters.category)).limit(1);
    if (cat) { conditions.push(eq(products.categoryId, cat.id)); }
    else conditions.push(sql`false`);
  }

  let rows = await db.query.products.findMany({
    where: and(...conditions),
    with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] }, variants: true, category: true },
    orderBy: filters.sort === "price_asc" ? [asc(products.basePrice)]
      : filters.sort === "price_desc" ? [desc(products.basePrice)]
      : [desc(products.createdAt)],
  });

  if (filters.color) rows = rows.filter(p => p.variants.some(v => (v.color || "").toLowerCase().includes(filters.color!.toLowerCase())));
  if (filters.size) rows = rows.filter(p => p.variants.some(v => (v.size || "").toLowerCase() === filters.size!.toLowerCase()));
  return rows;
}

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({
    where: eq(products.slug, slug),
    with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] }, variants: true, category: true },
  });
}

export async function getProductById(id: string) {
  return db.query.products.findFirst({
    where: eq(products.id, id),
    with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] }, variants: true, category: true },
  });
}
