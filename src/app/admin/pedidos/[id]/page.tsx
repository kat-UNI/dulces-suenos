import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, Gift, Mail, MapPin, Phone, Truck, UserRound } from "lucide-react";
import { db } from "@/db";
import { orders, orderItems, payments } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { formatPEN, ORDER_STATUS_LABELS, shippingAddressLines } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updateOrderStatusAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

const statuses = ["pending_payment", "paid", "packed", "shipped", "delivered", "cancelled"] as const;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function formatDate(value: Date | string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const condition = uuidPattern.test(id)
    ? or(eq(orders.id, id), eq(orders.code, id))
    : eq(orders.code, id);
  const [order] = await db.select().from(orders).where(condition).limit(1);
  if (!order) notFound();

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id)).limit(1);
  const addressLines = shippingAddressLines(order.shippingAddress);
  const statusTone = order.status === "delivered" ? "green" : order.status === "cancelled" ? "amber" : "pink";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/pedidos"><ArrowLeft className="h-4 w-4" /> Volver a Pedidos</Link>
          </Button>
          <h2 className="mt-3 text-xl font-extrabold text-brand-navy">Pedido {order.code}</h2>
          <p className="text-sm text-brand-navySoft">{formatDate(order.createdAt)} · {order.deliveryMethod === "pickup" ? "Recojo en tienda" : "Envío a domicilio"}</p>
        </div>
        <Badge tone={statusTone}>{ORDER_STATUS_LABELS[order.status] || order.status}</Badge>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="card-soft p-5">
            <h3 className="mb-4 font-semibold text-brand-navy">Datos del cliente</h3>
            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <p className="flex items-start gap-2"><UserRound className="mt-0.5 h-4 w-4 text-brand-pinkDark" /><span><span className="block text-xs text-brand-navySoft">Nombre</span>{order.customerName}</span></p>
              <p className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 text-brand-pinkDark" /><span><span className="block text-xs text-brand-navySoft">Correo</span>{order.customerEmail}</span></p>
              <p className="flex items-start gap-2"><Phone className="mt-0.5 h-4 w-4 text-brand-pinkDark" /><span><span className="block text-xs text-brand-navySoft">Teléfono</span>{order.customerPhone}</span></p>
            </div>
          </section>

          <section className="card-soft p-5">
            <h3 className="mb-4 font-semibold text-brand-navy">Productos</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="border-b border-brand-pink/30 text-left text-xs uppercase tracking-wide text-brand-navySoft">
                    <th className="pb-2 pr-3 font-medium">Producto</th>
                    <th className="pb-2 pr-3 font-medium">Cantidad</th>
                    <th className="pb-2 pr-3 font-medium">Precio unitario</th>
                    <th className="pb-2 text-right font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b border-brand-pink/20 last:border-0">
                      <td className="py-3 pr-3">
                        <span className="block font-medium text-brand-navy">{item.productName}</span>
                        {item.variantLabel && <span className="block text-xs text-brand-navySoft">{item.variantLabel}</span>}
                      </td>
                      <td className="py-3 pr-3">{item.quantity}</td>
                      <td className="py-3 pr-3">{formatPEN(item.unitPrice)}</td>
                      <td className="py-3 text-right font-medium">{formatPEN(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {(order.isGift || order.giftWrap || order.giftMessage) && (
            <section className="card-soft bg-brand-lilac/20 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-brand-navy"><Gift className="h-5 w-5 text-brand-pinkDark" /> Canastilla de regalo</h3>
              <p className="text-sm text-brand-navySoft">Envoltura premium: <b className="text-brand-navy">{order.giftWrap ? "Sí" : "No"}</b></p>
              {order.giftMessage ? (
                <blockquote className="mt-3 rounded-2xl bg-white/80 p-4 text-sm italic text-brand-navySoft">“{order.giftMessage}”</blockquote>
              ) : (
                <p className="mt-2 text-sm text-brand-navySoft">Sin mensaje en tarjeta.</p>
              )}
            </section>
          )}

          {order.notes && (
            <section className="card-soft p-5">
              <h3 className="mb-2 font-semibold text-brand-navy">Notas del pedido</h3>
              <p className="text-sm text-brand-navySoft">{order.notes}</p>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          <section className="card-soft p-5">
            <h3 className="mb-3 font-semibold text-brand-navy">Estado del pedido</h3>
            <form action={updateOrderStatusAction} className="space-y-3">
              <input type="hidden" name="id" value={order.id} />
              <label className="block text-xs font-medium text-brand-navySoft" htmlFor="order-status">Cambiar estado</label>
              <select id="order-status" name="status" defaultValue={order.status} className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm">
                {statuses.map((status) => <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>)}
              </select>
              <Button type="submit" className="w-full">Guardar estado</Button>
            </form>
            <p className="mt-3 text-xs text-brand-navySoft">El cambio se refleja en el panel y en el seguimiento del cliente. No se envía correo automático.</p>
          </section>

          <section className="card-soft p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-brand-navy"><CreditCard className="h-5 w-5 text-brand-pinkDark" /> Pago</h3>
            {payment ? (
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-brand-navySoft">Método</dt><dd className="font-medium">{payment.method}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-brand-navySoft">Estado</dt><dd className="font-medium">{payment.status}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-brand-navySoft">Referencia</dt><dd className="break-all text-right font-medium">{payment.providerRef || "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-brand-navySoft">Fecha de pago</dt><dd className="text-right font-medium">{formatDate(payment.paidAt)}</dd></div>
              </dl>
            ) : (
              <p className="text-sm text-brand-navySoft">Sin pago registrado.</p>
            )}
          </section>

          <section className="card-soft p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-brand-navy"><Truck className="h-5 w-5 text-brand-pinkDark" /> Entrega</h3>
            {order.deliveryMethod === "pickup" ? (
              <p className="text-sm text-brand-navySoft">Recojo en tienda en Huaral.</p>
            ) : (
              <div className="flex items-start gap-2 text-sm text-brand-navySoft">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-pinkDark" />
                <div>{addressLines.map((line) => <p key={line}>{line}</p>)}</div>
              </div>
            )}
          </section>

          <section className="card-soft p-5">
            <h3 className="mb-3 font-semibold text-brand-navy">Resumen</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-brand-navySoft">Subtotal</dt><dd>{formatPEN(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-brand-navySoft">Envío / envoltura</dt><dd>{formatPEN(order.shippingCost)}</dd></div>
              <div className="flex justify-between border-t border-brand-pink/30 pt-3 text-base font-bold text-brand-navy"><dt>Total</dt><dd>{formatPEN(order.total)}</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
