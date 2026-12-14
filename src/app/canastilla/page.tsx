"use client";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { useRouter } from "next/navigation";
import { formatPEN } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Gift, CreditCard } from "lucide-react";
import Image from "next/image";
import { useSession } from "next-auth/react";

type APIVariant = { id:string; size:string|null; color:string|null; price:string; stock:number };
type APIProduct = { id:string; name:string; slug:string; images:{url:string;alt:string|null}[]; variants:APIVariant[] };

const pack = [
  { name:"Body algodón orgánico", slug:"body-algodon-organico-manga-corta", price:35, image:"https://images.unsplash.com/photo-1522771930-78848d9293e8?w=400&q=80" },
  { name:"Manta conejito", slug:"manta-apego-conejito", price:42, image:"https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&q=80" },
  { name:"Set cuidado e higiene", slug:"kit-cuidado-higiene-6-piezas", price:45, image:"https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=400&q=80" },
  { name:"Vaso entrenador", slug:"vaso-entrenador-asas", price:28, image:"https://images.unsplash.com/photo-1584839404042-8bc21d240e91?w=400&q=80" },
  { name:"Peluche osito", slug:"peluche-osito-dormilon", price:38, image:"https://images.unsplash.com/photo-1559715541-5daf8a0296d0?w=400&q=80" },
];

export default function CanastillaPage() {
  const { addItem } = useCart();
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("¡Bienvenido al mundo, pequeño!");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => { sessionStorage.removeItem("ds_gift_v1"); }, []);

  const base = selected.reduce((s, n) => s + (pack.find(p=>p.slug===n)?.price||0), 0);
  const total = base + (selected.length>0?8:0);

  function toggle(slug:string) { setSelected(p => p.includes(slug) ? p.filter(s=>s!==slug) : [...p, slug]); }

  async function submit(e:React.FormEvent) {
    e.preventDefault();
    if (selected.length===0) { setError("Elige al menos un producto"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/products/by-slugs", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ slugs: selected }) });
      const data = await res.json();
      if (!res.ok) throw new Error("No se pudo cargar la selección");
      const products = (data.products || []) as APIProduct[];
      for (const p of products) {
        const v = p.variants.find(v => v.stock > 0) || p.variants[0];
        if (!v) continue;
        addItem({
          variantId: v.id, productId: p.id, slug: p.slug, name: p.name,
          image: p.images[0]?.url || pack.find(x=>x.slug===p.slug)?.image || "",
          size: v.size || undefined, color: v.color || undefined,
          price: Number(v.price), quantity: 1, maxStock: Math.max(1, v.stock),
        });
      }
      sessionStorage.setItem("ds_gift_v1", JSON.stringify({
        isGift: true, giftWrap: true,
        giftMessage: `${to ? `Para: ${to}\n` : ""}${message}`,
        customerName: session?.user?.name || "", customerEmail: session?.user?.email || "",
      }));
      router.push("/checkout");
    } catch (err:any) { setError(err.message || "No se pudo procesar"); }
    finally { setLoading(false); }
  }

  return (
    <div className="container-page py-10 max-w-5xl">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-lilac/50 px-4 py-1.5 text-sm font-medium text-brand-navy"><Gift className="h-4 w-4"/> Constructor de regalos</div>
        <h1 className="text-3xl font-extrabold text-brand-navy mt-3">Canastilla de regalo</h1>
        <p className="text-brand-navySoft mt-1">Elige productos, va en una caja decorativa y con tarjeta personalizada.</p>
      </div>
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            {pack.map(p => (
              <button type="button" key={p.slug} onClick={()=>toggle(p.slug)} className={`flex gap-3 rounded-2xl border p-3 text-left transition ${selected.includes(p.slug)?"border-brand-pinkDark bg-brand-pink/30":"border-brand-pink/30 bg-white hover:bg-brand-pink/10"}`}>
                <Image src={p.image} width={64} height={64} unoptimized alt={p.name} className="h-16 w-16 rounded-xl object-cover bg-brand-sand" />
                <div className="flex-1"><p className="font-semibold text-brand-navy text-sm">{p.name}</p><p className="text-sm text-brand-pinkDark font-medium">{formatPEN(p.price)}</p></div>
                <span className={`mt-1 h-5 w-5 rounded-full border flex items-center justify-center ${selected.includes(p.slug)?"bg-brand-pinkDark border-brand-pinkDark text-white":"border-brand-navySoft"}`}>{selected.includes(p.slug)?"✓":""}</span>
              </button>
            ))}
          </div>
          <div className="card-soft p-5 mt-5">
            <h2 className="font-semibold text-brand-navy mb-3">Tarjeta de mensaje</h2>
            <label className="text-xs font-medium">Para</label>
            <input className="mt-1 mb-3 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" value={to} onChange={e=>setTo(e.target.value)} placeholder="Nombre de la mamá o bebé" />
            <label className="text-xs font-medium">Mensaje</label>
            <textarea maxLength={300} className="mt-1 w-full rounded-xl border border-input bg-white p-3 text-sm" value={message} onChange={e=>setMessage(e.target.value)} />
            <p className="mt-1 text-[11px] text-brand-navySoft">Incluimos tu mensaje en una tarjeta artesanal.</p>
          </div>
        </div>
        <aside className="card-soft p-6 h-fit sticky top-20">
          <h2 className="font-semibold text-brand-navy text-lg mb-4">Tu canastilla</h2>
          {selected.length === 0 ? <p className="text-sm text-brand-navySoft">Aún no elegiste productos.</p> : (
            <ul className="text-sm space-y-1 mb-3">{selected.map(s => <li key={s} className="flex justify-between"><span className="text-brand-navySoft">{pack.find(p=>p.slug===s)?.name}</span><span>{formatPEN(pack.find(p=>p.slug===s)?.price||0)}</span></li>)}</ul>
          )}
          <div className="space-y-2 border-t border-brand-pink/30 pt-2 text-sm">
            <div className="flex justify-between"><span>Productos</span><span>{formatPEN(base)}</span></div>
            <div className="flex justify-between"><span>Caja y tarjeta</span><span>{selected.length?formatPEN(8):"—"}</span></div>
            <div className="flex justify-between text-lg font-bold text-brand-navy"><span>Total</span><span>{formatPEN(total)}</span></div>
          </div>
          {error && <p className="mt-2 text-xs text-amber-700 bg-amber-50 rounded-xl p-2">{error}</p>}
          <Button type="submit" className="w-full mt-5" size="lg" disabled={loading || selected.length===0}><CreditCard className="h-4 w-4"/> {loading?"Procesando...":"Continuar"}</Button>
          <p className="mt-3 text-[11px] text-center text-brand-navySoft">Incluye envoltura premium y tarjeta.</p>
        </aside>
      </form>
    </div>
  );
}
