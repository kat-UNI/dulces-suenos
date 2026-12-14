"use client";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { useRouter } from "next/navigation";
import { formatPEN } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { placeOrderAction } from "@/actions/orders";
import { CreditCard, Smartphone, Landmark, Store, Truck, CheckCircle2 } from "lucide-react";
import { useSession } from "next-auth/react";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<"delivery"|"pickup">("delivery");
  const [method, setMethod] = useState<"yape"|"plin"|"card"|"cash_store"|"simulated">("simulated");
  const [form, setForm] = useState({ customerName: session?.user?.name || "", customerEmail: session?.user?.email || "", customerPhone: "", line1: "", district: "Huaral", reference: "", notes: "", giftMessage: "" });
  const [isGift, setIsGift] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("ds_gift_v1");
      if (!raw) return;
      const gift = JSON.parse(raw);
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || gift.customerName || "",
        customerEmail: prev.customerEmail || gift.customerEmail || "",
        giftMessage: gift.giftMessage || "",
      }));
      setIsGift(Boolean(gift.isGift));
      setGiftWrap(Boolean(gift.giftWrap));
    } catch {}
  }, []);
  const shipping = delivery === "pickup" || subtotal >= 150 ? 0 : 10;
  const giftWrapCost = giftWrap ? 8 : 0;
  const total = subtotal + shipping + giftWrapCost;


  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await placeOrderAction({
        ...form, deliveryMethod: delivery, paymentMethod: method, isGift, giftWrap,
        shippingAddress: delivery === "delivery" ? { line1: form.line1, district: form.district, city: "Huaral", reference: form.reference } : undefined,
        items: items.map(i => ({ variantId: i.variantId, quantity: i.quantity, unitPrice: i.price, productName: i.name, variantLabel: [i.size, i.color].filter(Boolean).join(" / ") })),
      });
      if (res?.error) { setError(res.error); return; }
      clear();
      sessionStorage.removeItem("ds_gift_v1");
      router.push(`/pedido/${res!.code}`);
    } catch (err: any) { setError(err.message || "Error inesperado"); }
    finally { setLoading(false); }
  }

  if (items.length === 0) return <div className="container-page py-16 text-center"><h1 className="text-2xl font-bold">No hay productos en el carrito</h1><Button className="mt-4" onClick={()=>router.push("/catalogo")}>Ir al catálogo</Button></div>;

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-extrabold text-brand-navy mb-6">Finalizar compra</h1>
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section className="card-soft p-5">
            <h2 className="font-semibold text-brand-navy mb-4">1. Tus datos</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="text-xs font-medium">Nombre completo</label><input required className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" value={form.customerName} onChange={e=>setForm({...form,customerName:e.target.value})} /></div>
              <div><label className="text-xs font-medium">Correo</label><input required type="email" className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" value={form.customerEmail} onChange={e=>setForm({...form,customerEmail:e.target.value})} /></div>
              <div><label className="text-xs font-medium">Celular</label><input required minLength={9} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" placeholder="987654321" value={form.customerPhone} onChange={e=>setForm({...form,customerPhone:e.target.value})} /></div>
            </div>
          </section>

          <section className="card-soft p-5">
            <h2 className="font-semibold text-brand-navy mb-4">2. Entrega</h2>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={()=>setDelivery("delivery")} className={`flex items-center gap-2 rounded-2xl border p-4 text-sm ${delivery==="delivery"?"border-brand-pinkDark bg-brand-pink/30":"border-brand-pink/30 bg-white"}`}><Truck className="h-5 w-5"/> Envío a domicilio</button>
              <button type="button" onClick={()=>setDelivery("pickup")} className={`flex items-center gap-2 rounded-2xl border p-4 text-sm ${delivery==="pickup"?"border-brand-pinkDark bg-brand-pink/30":"border-brand-pink/30 bg-white"}`}><Store className="h-5 w-5"/> Recojo en tienda</button>
            </div>
            {delivery === "delivery" ? (
              <div className="grid gap-3 sm:grid-cols-2 mt-4">
                <div className="sm:col-span-2"><label className="text-xs font-medium">Dirección</label><input required className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" placeholder="Jr. Huallaga 245" value={form.line1} onChange={e=>setForm({...form,line1:e.target.value})} /></div>
                <div><label className="text-xs font-medium">Distrito</label><input required className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" value={form.district} onChange={e=>setForm({...form,district:e.target.value})} /></div>
                <div><label className="text-xs font-medium">Referencia (opcional)</label><input className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" value={form.reference} onChange={e=>setForm({...form,reference:e.target.value})} /></div>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-brand-sky/30 p-4 text-sm text-brand-navySoft">Recogerás en nuestra tienda en Huaral. Te avisaremos por correo cuando esté listo.</p>
            )}
          </section>

          <section className="card-soft p-5">
            <h2 className="font-semibold text-brand-navy mb-4">3. Método de pago</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { k:"yape", label:"Yape", icon:Smartphone }, { k:"plin", label:"Plin", icon:Smartphone },
                { k:"card", label:"Tarjeta", icon:CreditCard }, { k:"simulated", label:"Simulado", icon:Landmark },
              ].map(m => <button key={m.k} type="button" onClick={()=>setMethod(m.k as any)} className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-xs ${method===m.k?"border-brand-pinkDark bg-brand-pink/30":"border-brand-pink/30 bg-white"}`}><m.icon className="h-5 w-5"/>{m.label}</button>)}
            </div>
            <p className="mt-3 text-xs text-brand-navySoft">Pago simulado para el proyecto. Integrable con Culqi / Mercado Pago configurando las llaves.</p>
          </section>

          <section className="card-soft p-5">
            <h2 className="font-semibold text-brand-navy mb-4">4. Detalles especiales</h2>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isGift} onChange={e=>setIsGift(e.target.checked)} /> Es un regalo</label>
            {isGift && (
              <div className="mt-3 space-y-3">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={giftWrap} onChange={e=>setGiftWrap(e.target.checked)} /> Agregar envoltura de regalo</label>
                <div><label className="text-xs font-medium">Mensaje en tarjeta</label><textarea maxLength={300} className="mt-1 w-full rounded-xl border border-input bg-white p-3 text-sm" placeholder="¡Feliz llegada, Luciana!" value={form.giftMessage} onChange={e=>setForm({...form,giftMessage:e.target.value})} /></div>
              </div>
            )}
            <div className="mt-3"><label className="text-xs font-medium">Notas del pedido</label><textarea className="mt-1 w-full rounded-xl border border-input bg-white p-3 text-sm" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} /></div>
          </section>
        </div>

        <aside className="card-soft p-6 h-fit sticky top-20">
          <h2 className="font-semibold text-brand-navy text-lg mb-4">Resumen</h2>
          <div className="space-y-2 mb-4">
            {items.map(i => <div key={i.variantId} className="flex justify-between text-sm"><span className="text-brand-navySoft truncate max-w-[180px]">{i.name} x{i.quantity}</span><span>{formatPEN(i.price*i.quantity)}</span></div>)}
          </div>
          <div className="space-y-2 border-t border-brand-pink/30 pt-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPEN(subtotal)}</span></div>
            <div className="flex justify-between"><span>Envío</span><span>{shipping===0?"Gratis":formatPEN(shipping)}</span></div>
            {giftWrap && <div className="flex justify-between"><span>Envoltura premium</span><span>{formatPEN(giftWrapCost)}</span></div>}
            <div className="flex justify-between text-lg font-bold text-brand-navy"><span>Total</span><span>{formatPEN(total)}</span></div>
          </div>
          {error && <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-xl p-2">{error}</p>}
          <Button type="submit" size="lg" className="w-full mt-5" disabled={loading}>{loading?"Procesando...":<><CheckCircle2 className="h-4 w-4"/> Confirmar pedido</>}</Button>
          <p className="mt-3 text-[11px] text-brand-navySoft text-center">Al confirmar aceptas nuestros términos y condiciones.</p>
        </aside>
      </form>
    </div>
  );
}
