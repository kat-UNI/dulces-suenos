"use client";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/cart/cart-provider";
import { formatPEN } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";

export default function CarritoPage() {
  const { items, removeItem, updateQty, subtotal, clear } = useCart();
  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 10;
  const total = subtotal + shipping;

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-extrabold text-brand-navy mb-6">Tu carrito</h1>
      {items.length === 0 ? (
        <div className="card-soft p-10 text-center">
          <ShoppingBag className="h-12 w-12 mx-auto text-brand-pinkDark mb-3" />
          <p className="text-brand-navySoft mb-4">Tu carrito está vacío.</p>
          <Button asChild><Link href="/catalogo">Explorar productos</Link></Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.variantId} className="card-soft p-4 flex gap-4 items-center">
                <div className="relative h-24 w-24 rounded-xl overflow-hidden bg-brand-sand flex-shrink-0">
                  <Image src={item.image || "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=300&q=80"} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/producto/${item.slug}`} className="font-semibold text-brand-navy hover:text-brand-pinkDark block truncate">{item.name}</Link>
                  <p className="text-xs text-brand-navySoft">{[item.size, item.color].filter(Boolean).join(" / ")}</p>
                  <p className="text-sm font-medium text-brand-navy mt-1">{formatPEN(item.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center rounded-full border border-brand-pink/40 bg-white">
                    <button className="h-8 w-8 inline-flex items-center justify-center" onClick={()=>updateQty(item.variantId, item.quantity-1)}><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button className="h-8 w-8 inline-flex items-center justify-center" onClick={()=>updateQty(item.variantId, item.quantity+1)}><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <button onClick={()=>removeItem(item.variantId)} className="p-2 text-red-400 hover:text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
            <button onClick={clear} className="text-sm text-brand-navySoft underline">Vaciar carrito</button>
          </div>
          <div className="card-soft p-6 h-fit">
            <h2 className="font-semibold text-brand-navy text-lg mb-4">Resumen</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-brand-navySoft">Subtotal</span><span>{formatPEN(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-brand-navySoft">Envío</span><span>{shipping === 0 ? <span className="text-emerald-700">Gratis</span> : formatPEN(shipping)}</span></div>
              <p className="text-xs text-brand-navySoft">Envío gratis desde S/ 150 (o recojo en tienda).</p>
              <div className="border-t border-brand-pink/30 pt-2 flex justify-between font-bold text-brand-navy text-base"><span>Total</span><span>{formatPEN(total)}</span></div>
            </div>
            <Button className="w-full mt-5" size="lg" asChild><Link href="/checkout">Continuar al pago</Link></Button>
            <p className="mt-3 text-[11px] text-brand-navySoft text-center">Pago simulado seguro · Yape / Plin / Tarjeta</p>
          </div>
        </div>
      )}
    </div>
  );
}
