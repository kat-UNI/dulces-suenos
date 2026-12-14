import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { AccountNav } from "@/components/account/nav";
import { formatPEN, ORDER_STATUS_LABELS } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";


export const dynamic = "force-dynamic";

export default async function PedidosPage() {
  const session = await auth(); if (!session?.user?.id) redirect("/cuenta/ingresar");
  const list = await db.select().from(orders).where(eq(orders.userId, session.user.id)).orderBy(desc(orders.createdAt));
  return (
    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <AccountNav name={session.user.name || ""} email={session.user.email || ""} />
        <div>
          <h1 className="text-2xl font-extrabold text-brand-navy mb-5">Mis pedidos</h1>
          {list.length === 0 ? <div className="card-soft p-10 text-center text-brand-navySoft">Aún no tienes pedidos. <Link href="/catalogo" className="text-brand-pinkDark underline">Explorar catálogo</Link></div> : (
            <div className="space-y-3">{list.map(o => (
              <div key={o.id} className="card-soft p-5 flex flex-wrap items-center justify-between gap-4">
                <div><p className="font-semibold text-brand-navy">{o.code}</p><p className="text-xs text-brand-navySoft">{new Date(o.createdAt).toLocaleDateString("es-PE")} · {o.deliveryMethod==="pickup"?"Recojo en tienda":"Envío"}</p></div>
                <Badge tone={o.status==="delivered"?"green":"pink"}>{ORDER_STATUS_LABELS[o.status]}</Badge>
                <div className="flex items-center gap-3"><span className="font-bold text-brand-navy">{formatPEN(o.total)}</span><Button size="sm" variant="outline" asChild><Link href={`/pedido/${o.code}`}>Ver detalle</Link></Button></div>
              </div>
            ))}</div>
          )}
        </div>
      </div>
    </div>
  );
}
