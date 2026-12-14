import Link from "next/link";
import { db } from "@/db";
import { orders, orderItems, payments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { formatPEN, ORDER_STATUS_LABELS, shippingAddressLines } from "@/lib/utils";
import { notFound } from "next/navigation";
import { CheckCircle2, Truck, Package, Home, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
const steps = ["paid", "packed", "shipped", "delivered"];

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [order] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  if (!order) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id)).limit(1);
  const currentIdx = steps.indexOf(order.status);

  return (
    <div className="container-page py-10 max-w-3xl">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700"><CheckCircle2 className="h-9 w-9" /></div>
        <h1 className="text-3xl font-extrabold text-brand-navy mt-4">¡Gracias por tu compra!</h1>
        <p className="text-brand-navySoft mt-1">Tu pedido <b className="text-brand-navy">{order.code}</b> ha sido confirmado.</p>
        <Badge tone={order.status === "delivered" ? "green" : "pink"} className="mt-3">{ORDER_STATUS_LABELS[order.status]}</Badge>
      </div>

      <div className="card-soft p-6 mb-6">
        <h2 className="font-semibold text-brand-navy mb-6">Seguimiento de pedido</h2>
        <div className="flex items-start justify-between relative">
          <div className="absolute left-6 right-6 top-5 h-1 bg-brand-pink/30" />
          <div className="absolute left-6 top-5 h-1 bg-brand-pinkDark transition-all" style={{ width: `${Math.max(0, currentIdx) * 33.33}%` }} />
          {steps.map((s, i) => (
            <div key={s} className="relative z-10 flex flex-col items-center gap-2 w-1/4 text-center">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center ${i <= currentIdx ? "bg-brand-pinkDark text-white" : "bg-white border-2 border-brand-pink/40 text-brand-navySoft"}`}>
                {s === "paid" ? <CheckCircle2 className="h-5 w-5" /> : s === "packed" ? <Package className="h-5 w-5" /> : s === "shipped" ? <Truck className="h-5 w-5" /> : <Home className="h-5 w-5" />}
              </div>
              <span className={`text-xs font-medium ${i <= currentIdx ? "text-brand-navy" : "text-brand-navySoft"}`}>{ORDER_STATUS_LABELS[s]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card-soft p-6 mb-6">
        <h2 className="font-semibold text-brand-navy mb-3">Productos</h2>
        {items.map(i => <div key={i.id} className="flex justify-between py-2 border-b border-brand-pink/20 text-sm last:border-0"><span>{i.productName} <span className="text-brand-navySoft">({i.variantLabel}) x{i.quantity}</span></span><span className="font-medium">{formatPEN(i.lineTotal)}</span></div>)}
        <div className="flex justify-between pt-3 font-bold text-brand-navy"><span>Total</span><span>{formatPEN(order.total)}</span></div>
        {payment && <p className="mt-2 text-xs text-brand-navySoft">Pagado con <b>{payment.method}</b> · Ref: {payment.providerRef}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 mb-6">
        <div className="card-soft p-5"><h3 className="font-semibold mb-2">Entrega</h3><p className="text-sm text-brand-navySoft">{order.deliveryMethod === "pickup" ? "Recojo en tienda (Huaral)" : shippingAddressLines(order.shippingAddress).map((line) => <span key={line} className="block">{line}</span>)}</p></div>
        <div className="card-soft p-5"><h3 className="font-semibold mb-2">Contacto</h3><p className="text-sm text-brand-navySoft">{order.customerName}<br />{order.customerEmail}<br />{order.customerPhone}</p></div>
      </div>
      {order.isGift && <div className="card-soft p-5 mb-6 bg-brand-lilac/30"><h3 className="font-semibold flex items-center gap-2 mb-2"><Gift className="h-5 w-5" /> Detalle de regalo</h3><p className="text-sm italic text-brand-navySoft">&ldquo;{order.giftMessage}&rdquo;</p></div>}

      <div className="flex flex-wrap gap-3">
        <Button asChild><Link href="/catalogo">Seguir comprando</Link></Button>
        <Button variant="outline" asChild><Link href="/soporte">¿Necesitas ayuda?</Link></Button>
      </div>
    </div>
  );
}
