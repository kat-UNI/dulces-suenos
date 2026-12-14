"use client";
import Link from "next/link";
import Image from "next/image";
import { formatPEN } from "@/lib/utils";
import { ShoppingBag } from "lucide-react";

type P = { id: string; name: string; slug: string; basePrice: string; ageRange: string | null; image: string; category: string; featured?: boolean; minVariantPrice: number; };
export function ProductCard({ product }: { product: P }) {

  return (
    <div className="card-soft overflow-hidden group flex flex-col">
      <Link href={`/producto/${product.slug}`} className="relative block aspect-square bg-brand-sand overflow-hidden">
        <Image src={product.image} alt={product.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width:768px) 50vw, 25vw" />
        {product.featured && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-brand-navy shadow">Favorito</span>}
      </Link>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <p className="text-[11px] uppercase tracking-wide text-brand-navySoft">{product.category}</p>
        <Link href={`/producto/${product.slug}`} className="font-semibold text-brand-navy leading-snug hover:text-brand-pinkDark">{product.name}</Link>
        <p className="text-xs text-brand-navySoft">{product.ageRange || "Todas las edades"}</p>
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="font-bold text-brand-navy">{formatPEN(product.minVariantPrice)}</span>
          <Link href={`/producto/${product.slug}`} className="inline-flex items-center gap-1 rounded-full bg-brand-pink/50 px-3 py-1.5 text-xs font-semibold text-brand-navy hover:bg-brand-pink">
            <ShoppingBag className="h-3.5 w-3.5" /> Ver
          </Link>
        </div>
      </div>
    </div>
  );
}
