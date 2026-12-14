import { db } from "@/db";
import { orders, products, users, orderItems, productVariants, supportTickets } from "@/db/schema";
import { sql, eq, desc } from "drizzle-orm";
import { SalesChart, OrdersChart, TopProductsChart } from "@/components/admin/charts";
import { formatPEN } from "@/lib/utils";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, ShoppingCart, Package, Users, AlertTriangle, ChevronRight } from "lucide-react";
import { resolveTicketAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();
  const months = Array.from({length:6},(_,i)=>{ const d=new Date(now.getFullYear(), now.getMonth()-5+i, 1); return { key:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`, label:d.toLocaleDateString("es-PE",{month:"short"}) }; });
  const salesRows = await db.select({ month: sql<string>`to_char(${orders.createdAt}, 'YYYY-MM')`, total: sql<string>`sum(${orders.total})`, orders: sql<number>`count(*)::int` }).from(orders).groupBy(sql`to_char(${orders.createdAt}, 'YYYY-MM')`);
  const chart = months.map(m => { const r=salesRows.find(s=>s.month===m.key); return { month:m.label, total:Number(r?.total||0), orders:r?.orders||0 }; });
  const [stats] = await db.select({ revenue: sql<string>`coalesce(sum(${orders.total}),'0')`, count: sql<number>`count(*)::int` }).from(orders).where(sql`${orders.status} != 'cancelled'`);
  const [prodCount] = await db.select({ c: sql<number>`count(*)::int` }).from(products);
  const [userCount] = await db.select({ c: sql<number>`count(*)::int` }).from(users).where(eq(users.role,"customer"));
  const top = await db.select({ name:orderItems.productName, qty:sql<number>`sum(${orderItems.quantity})::int` }).from(orderItems).groupBy(orderItems.productName).orderBy(desc(sql`sum(${orderItems.quantity})`)).limit(5);
  const low = await db.select({ id:productVariants.id, sku:productVariants.sku, stock:productVariants.stock, minStock:productVariants.minStock, name:products.name }).from(productVariants).innerJoin(products,eq(products.id,productVariants.productId)).where(sql`${productVariants.stock} <= ${productVariants.minStock}`).limit(5);
  const recent = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(5);
  const tickets = await db.select().from(supportTickets).where(eq(supportTickets.status,"open")).limit(5);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon:DollarSign, label:"Ventas totales", value:formatPEN(stats?.revenue||"0"), tone:"bg-brand-pink/40" },
          { icon:ShoppingCart, label:"Pedidos", value:String(stats?.count||0), tone:"bg-brand-lilac/40" },
          { icon:Package, label:"Productos", value:String(prodCount?.c||0), tone:"bg-brand-sky/40" },
          { icon:Users, label:"Clientes", value:String(userCount?.c||0), tone:"bg-emerald-100" },
        ].map(k=><div key={k.label} className="card-soft p-5 flex items-center gap-4"><div className={`rounded-2xl p-3 ${k.tone}`}><k.icon className="h-5 w-5 text-brand-navy"/></div><div><p className="text-xs text-brand-navySoft">{k.label}</p><p className="text-xl font-extrabold text-brand-navy">{k.value}</p></div></div>)}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Ventas por mes</h2><SalesChart data={chart} /></div>
        <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Pedidos por mes</h2><OrdersChart data={chart} /></div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Productos más vendidos</h2>{top.length?<TopProductsChart data={top}/>:<p className="text-sm text-brand-navySoft">Sin datos aún.</p>}
          <div className="mt-3 space-y-1">{top.map((t,i)=><div key={t.name} className="flex justify-between text-sm"><span className="truncate max-w-[220px] text-brand-navySoft">{i+1}. {t.name}</span><b>{t.qty} und</b></div>)}</div>
        </div>
        <div className="space-y-6">
          <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-3 flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500"/> Alertas de stock</h2>{low.length?low.map(l=><div key={l.id} className="flex justify-between text-sm py-1 border-b border-brand-pink/20 last:border-0"><span className="truncate max-w-[200px]">{l.name} <span className="text-brand-navySoft">({l.sku})</span></span><Badge tone="amber">{l.stock} / mín {l.minStock}</Badge></div>):<p className="text-sm text-emerald-700">Todo con stock saludable.</p>}<Link href="/admin/inventario" className="mt-3 inline-flex text-sm text-brand-pinkDark font-medium">Ver inventario →</Link></div>
          <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-3">Tickets abiertos</h2>{tickets.length?tickets.map(t=><div key={t.id} className="flex items-center justify-between gap-2 text-sm py-1 border-b border-brand-pink/20 last:border-0"><span className="truncate max-w-[220px]">{t.subject}</span><form action={resolveTicketAction}><input type="hidden" name="id" value={t.id}/><Button size="sm" variant="outline" type="submit">Resolver</Button></form></div>):<p className="text-sm text-emerald-700">Sin tickets pendientes.</p>}</div>
        </div>
      </div>

      <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-3">Últimos pedidos</h2><div className="space-y-2">{recent.map(o=><Link key={o.id} href="/admin/pedidos" className="flex items-center justify-between rounded-xl border border-brand-pink/20 px-3 py-2 text-sm hover:bg-brand-pink/10"><span><b>{o.code}</b> · {o.customerName}</span><span className="flex items-center gap-3"><Badge tone={o.status==="delivered"?"green":"pink"}>{o.status}</Badge><b>{formatPEN(o.total)}</b><ChevronRight className="h-4 w-4"/></span></Link>)}</div></div>
    </div>
  );
}
