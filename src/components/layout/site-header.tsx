"use client";
import Link from "next/link";
import { ShoppingBag, Heart, User, Menu, X, Search, Baby } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { useSession } from "next-auth/react";

const links = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo?category=ropa", label: "Ropa" },
  { href: "/catalogo?category=accesorios", label: "Accesorios" },
  { href: "/canastilla", label: "Canastilla de regalo" },
  { href: "/soporte", label: "Ayuda" },
];

export function SiteHeader() {
  const { count } = useCart();
  const { data: session } = useSession();
  const accountHref = (session?.user as any)?.role === "admin" ? "/admin" : "/cuenta/perfil";
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-brand-pink/30 bg-brand-cream/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-brand-navy">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-pink"><Baby className="h-5 w-5 text-brand-navy" /></span>
          <span className="text-lg leading-none">Dulces <span className="text-brand-pinkDark">Sueños</span></span>
        </Link>
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-brand-navySoft">
          {links.map(l => <Link key={l.href} href={l.href} className="hover:text-brand-navy transition-colors">{l.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/catalogo" className="p-2 rounded-full hover:bg-brand-pink/30 text-brand-navy" aria-label="Buscar"><Search className="h-5 w-5" /></Link>
          <Link href="/cuenta/favoritos" className="p-2 rounded-full hover:bg-brand-pink/30 text-brand-navy hidden sm:inline-flex" aria-label="Favoritos"><Heart className="h-5 w-5" /></Link>
          <Link href={accountHref} className="p-2 rounded-full hover:bg-brand-pink/30 text-brand-navy" aria-label="Mi cuenta"><User className="h-5 w-5" /></Link>
          <Link href="/carrito" className="relative p-2 rounded-full hover:bg-brand-pink/30 text-brand-navy" aria-label="Carrito">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-pinkDark px-1 text-[10px] font-bold text-brand-navy">{count}</span>}
          </Link>
          <button className="md:hidden p-2 rounded-full hover:bg-brand-pink/30" onClick={() => setOpen(v=>!v)} aria-label="Menú">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-brand-pink/20 bg-brand-cream px-4 py-3 space-y-2">
          {links.map(l => <Link key={l.href} href={l.href} onClick={()=>setOpen(false)} className="block py-2 text-sm font-medium text-brand-navy">{l.label}</Link>)}
          <Link href={accountHref} onClick={()=>setOpen(false)} className="block py-2 text-sm font-medium text-brand-navy">Mi cuenta</Link>
        </div>
      )}
    </header>
  );
}
