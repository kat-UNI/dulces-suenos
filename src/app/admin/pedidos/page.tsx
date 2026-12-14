import { db } from "@/db";
import { orders } from "@/db/schema";
import { desc } from "drizzle-orm";
import { formatPEN, ORDER_STATUS_LABELS } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updateOrderStatusAction } from "@/actions/admin";
import Link from "next/link";

export const dynamic = "force-dynamic";
const statuses = ["pending_payment","paid","packed","shipped","delivered","cancelled"];

export default async function AdminPedidosPage() {
  const list = await db.select().from(orders).orderBy(desc(orders.createdAt));

  return (
    <div className="card-soft p-5 overflow-x-auto">
      <h2 className="font-semibold text-brand-navy mb-4">Pedidos ({list.length})</h2>
      <table className="w-full text-sm min-w-[900px]"><thead className="bg-brand-pink/20"><tr><th className="p-3 text-left">Pedido</th><th className="p-3 text-left">Cliente</th><th className="p-3 text-left">Fecha</th><th className="p-3 text-left">Total</th><th className="p-3 text-left">Estado</th><th className="p-3 text-left">Cambiar estado</th><th className="p-3 text-left">Detalle</th></tr></thead>
        <tbody>{list.map(o=><tr key={o.id} className="border-b border-brand-pink/20">
          <td className="p-3 font-medium">{o.code}</td>
          <td className="p-3"><span className="block">{o.customerName}</span><span className="text-xs text-brand-navySoft">{o.customerEmail}</span></td>
          <td className="p-3 text-brand-navySoft">{new Date(o.createdAt).toLocaleDateString("es-PE")}</td>
          <td className="p-3 font-semibold">{formatPEN(o.total)}</td>
          <td className="p-3"><Badge tone={o.status==="delivered"?"green":o.status==="cancelled"?"amber":"pink"}>{ORDER_STATUS_LABELS[o.status]}</Badge></td>
          <td className="p-3"><form action={updateOrderStatusAction} className="flex gap-1"><input type="hidden" name="id" value={o.id}/><select name="status" defaultValue={o.status} className="h-8 rounded-lg border border-input bg-white px-2 text-xs">{statuses.map(s=><option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>)}</select><Button size="sm" type="submit" variant="outline" className="h-8">Actualizar</Button></form></td>
          <td className="p-3"><Button size="sm" variant="ghost" asChild><Link href={`/admin/pedidos/${o.id}`}>Ver</Link></Button></td>
        </tr>)}</tbody>
      </table>
    </div>
  );
}
