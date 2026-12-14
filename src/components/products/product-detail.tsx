"use client";
import Image from "next/image";
import { useState } from "react";
import { formatPEN } from "@/lib/utils";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, ShoppingBag, Heart, Truck, Store } from "lucide-react";
import { useSession } from "next-auth/react";

type Variant = { id: string; sku: string; size: string | null; color: string | null; colorHex: string | null; price: string; stock: number; minStock: number; };
type Product = { id: string; name: string; slug: string; description: string; ageRange: string | null; material: string | null; brand: string | null; images: { url: string; alt: string | null }[]; variants: Variant[]; category: { name: string; slug: string } };

export function ProductDetail({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [selected, setSelected] = useState<Variant>(product.variants[0]);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [added, setAdded] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [favoriteMessage, setFavoriteMessage] = useState("");
  const { status } = useSession();


  const sizes = Array.from(new Set(product.variants.map(v => v.size).filter(Boolean))) as string[];
  const colors = Array.from(new Map(product.variants.filter(v=>v.color).map(v => [v.color, v])).values());

  function pickVariant(patch: { size?: string | null; color?: string | null }) {
    const size = patch.size !== undefined ? patch.size : selected?.size;
    const color = patch.color !== undefined ? patch.color : selected?.color;
    const found = product.variants.find(v => (size ? v.size === size : true) && (color ? v.color === color : true)) || product.variants.find(v => v.size === size || v.color === color);
    if (found) { setSelected(found); setQty(1); }
  }

  const out = !selected || selected.stock <= 0;
  const low = selected && selected.stock > 0 && selected.stock <= selected.minStock;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-brand-sand border border-brand-pink/20">
          <Image src={product.images[img]?.url || "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&q=80"} alt={product.images[img]?.alt || product.name} fill className="object-cover" priority />
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-2">
            {product.images.map((im, i) => (
              <button key={i} onClick={() => setImg(i)} className={`relative aspect-square overflow-hidden rounded-xl border ${i===img?"border-brand-pinkDark":"border-transparent"}`}>
                <Image src={im.url} alt={im.alt || product.name} fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="py-2">
        <p className="text-xs uppercase tracking-wide text-brand-navySoft">{product.category.name}</p>
        <h1 className="mt-1 text-3xl font-extrabold text-brand-navy">{product.name}</h1>
        <p className="mt-2 text-2xl font-bold text-brand-pinkDark">{formatPEN(selected?.price || product.variants[0].price)}</p>
        <p className="mt-4 text-brand-navySoft leading-relaxed">{product.description}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {product.ageRange && <Badge tone="lilac">Edad: {product.ageRange}</Badge>}
          {product.material && <Badge tone="sky">Material: {product.material}</Badge>}
          {product.brand && <Badge tone="pink">Marca: {product.brand}</Badge>}
        </div>

        {sizes.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-semibold text-brand-navy mb-2">Talla</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map(s => (
                <button key={s} onClick={() => pickVariant({ size: s })} className={`rounded-full px-4 py-2 text-sm border ${selected?.size===s?"bg-brand-pinkDark text-brand-navy border-brand-pinkDark":"bg-white border-brand-pink/40 text-brand-navy hover:bg-brand-pink/30"}`}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {colors.length > 0 && (
          <div className="mt-5">
            <p className="text-sm font-semibold text-brand-navy mb-2">Color: <span className="font-normal text-brand-navySoft">{selected?.color}</span></p>
            <div className="flex flex-wrap gap-2">
              {colors.map(v => (
                <button key={v.color!} onClick={() => pickVariant({ color: v.color })} title={v.color || ""} className={`h-9 w-9 rounded-full border-2 ${selected?.color===v.color?"border-brand-navy scale-110":"border-white"} shadow`} style={{backgroundColor: v.colorHex || '#eee'}} />
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-4">
          <div className="inline-flex items-center rounded-full border border-brand-pink/40 bg-white">
            <button className="h-10 w-10 inline-flex items-center justify-center text-brand-navy" onClick={()=>setQty(q=>Math.max(1,q-1))}><Minus className="h-4 w-4" /></button>
            <span className="w-10 text-center text-sm font-semibold">{qty}</span>
            <button className="h-10 w-10 inline-flex items-center justify-center text-brand-navy" onClick={()=>setQty(q=>Math.min(selected?.stock||1,q+1))}><Plus className="h-4 w-4" /></button>
          </div>
          <div className="text-sm">
            {out ? <span className="text-red-500 font-medium">Agotado</span> : low ? <span className="text-amber-600 font-medium">¡Quedan {selected.stock}!</span> : <span className="text-emerald-700">En stock ({selected.stock})</span>}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" disabled={out} onClick={() => { if(!selected) return; addItem({ variantId: selected.id, productId: product.id, slug: product.slug, name: product.name, image: product.images[0]?.url || "", size: selected.size || undefined, color: selected.color || undefined, price: Number(selected.price), quantity: qty, maxStock: selected.stock }); setAdded(true); setTimeout(()=>setAdded(false), 1500); }}>
            <ShoppingBag className="h-4 w-4" /> {added ? "¡Agregado!" : "Agregar al carrito"}
          </Button>
          <div>
            <Button type="button" variant="outline" size="lg" aria-pressed={favorite} onClick={async()=>{
              if (status !== "authenticated") { setFavoriteMessage("Inicia sesión para guardar favoritos."); return; }
              const res = await fetch("/api/favorites/toggle", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({productId: product.id})});
              if (res.ok) { const data = await res.json(); setFavorite(Boolean(data.favorite)); setFavoriteMessage(data.favorite ? "Guardado en favoritos" : "Quitado de favoritos"); }
              else setFavoriteMessage("No se pudo actualizar favoritos.");
            }}><Heart className={`h-4 w-4 ${favorite ? "fill-brand-pinkDark text-brand-pinkDark" : ""}`} /> {favorite ? "En favoritos" : "Favorito"}</Button>
            {favoriteMessage && <p className="mt-1 text-[11px] text-brand-navySoft">{favoriteMessage}</p>}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-brand-navySoft">
          <div className="flex gap-3 rounded-2xl bg-brand-sky/30 p-3"><Truck className="h-5 w-5 text-brand-navy mt-0.5" /><div><p className="font-medium text-brand-navy">Envío a domicilio</p><p>Gratis desde S/ 150 en Huaral</p></div></div>
          <div className="flex gap-3 rounded-2xl bg-brand-lilac/30 p-3"><Store className="h-5 w-5 text-brand-navy mt-0.5" /><div><p className="font-medium text-brand-navy">Recojo en tienda</p><p>Gratis, listo en 24h</p></div></div>
        </div>
        <p className="mt-4 text-xs text-brand-navySoft">SKU: {selected?.sku}</p>
      </div>
    </div>
  );
}
