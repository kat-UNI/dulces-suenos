import { db } from "@/db";
import { users, babies, orders } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { formatPEN } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminClientesPage() {
  const clients = await db.select().from(users).where(eq(users.role,"customer"));
  const babiesList = await db.select().from(babies);
  const orderStats = await db.select({ userId:orders.userId, total:sql<string>`coalesce(sum(${orders.total}),'0')`, count:sql<number>`count(*)::int` }).from(orders).groupBy(orders.userId);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3"><div className="card-soft p-5"><p className="text-xs text-brand-navySoft">Clientes registrados</p><p className="text-2xl font-extrabold">{clients.length}</p></div><div className="card-soft p-5"><p className="text-xs text-brand-navySoft">Bebés perfilados</p><p className="text-2xl font-extrabold">{babiesList.length}</p></div><div className="card-soft p-5"><p className="text-xs text-brand-navySoft">Segmentos de campaña</p><p className="text-2xl font-extrabold">4</p></div></div>
      <div className="card-soft p-5 overflow-x-auto">
        <h2 className="font-semibold text-brand-navy mb-4">Clientes y segmentación por edad del bebé</h2>
        <table className="w-full text-sm min-w-[680px]"><thead className="bg-brand-pink/20"><tr><th className="p-3 text-left">Cliente</th><th className="p-3 text-left">Contacto</th><th className="p-3 text-left">Bebé</th><th className="p-3 text-left">Segmento</th><th className="p-3 text-left">Compras</th><th className="p-3 text-left">Total</th></tr></thead>
          <tbody>{clients.map(c=>{ const b=babiesList.find(x=>x.userId===c.id); const st=orderStats.find(s=>s.userId===c.id); const age=b?.birthDate?Math.floor((Date.now()-new Date(b.birthDate).getTime())/(1000*60*60*24*30)):null; const seg=age===null?"Sin dato":age<=6?"0-6m":age<=12?"6-12m":age<=24?"1-2y":"2y+"; return <tr key={c.id} className="border-b border-brand-pink/20"><td className="p-3 font-medium">{c.name}</td><td className="p-3 text-brand-navySoft">{c.email}<br/>{c.phone}</td><td className="p-3">{b?.name||"—"}</td><td className="p-3"><Badge tone="lilac">{seg}</Badge></td><td className="p-3">{st?.count||0}</td><td className="p-3 font-semibold">{formatPEN(st?.total||"0")}</td></tr>;})}</tbody>
        </table>
      </div>
    </div>
  );
}
