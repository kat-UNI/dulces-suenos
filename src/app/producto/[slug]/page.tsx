import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/catalog";
import { ProductDetail } from "@/components/products/product-detail";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  return (
    <div className="container-page py-8">
      <div className="mb-4 text-sm text-brand-navySoft"><Link href="/" className="hover:text-brand-navy">Inicio</Link> / <Link href="/catalogo" className="hover:text-brand-navy">Catálogo</Link> / <Link href={`/catalogo?category=${product.category.slug}`} className="hover:text-brand-navy">{product.category.name}</Link> / <span className="text-brand-navy">{product.name}</span></div>
      <ProductDetail product={product as any} />
    </div>
  );
}
