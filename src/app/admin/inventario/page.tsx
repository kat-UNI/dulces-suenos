import { db } from "@/db";
import { productVariants, products, suppliers, purchaseOrders, purchaseOrderItems } from "@/db/schema";
import { asc } from "drizzle-orm";
import { SupplierForm, PurchaseOrderForm } from "@/components/admin/forms";
import { updateStockAction, receivePurchaseOrderAction } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminInventarioPage() {
  const [variants, prods, sups, pos] = await Promise.all([
    db.select().from(productVariants).orderBy(asc(productVariants.stock)),
    db.select().from(products), db.select().from(suppliers), db.select().from(purchaseOrders),
  ]);
  const poItems = await db.select().from(purchaseOrderItems);
  const low = variants.filter(v=>v.stock<=v.minStock);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-soft p-5"><p className="text-xs text-brand-navySoft">Variantes totales</p><p className="text-2xl font-extrabold">{variants.length}</p></div>
        <div className="card-soft p-5"><p className="text-xs text-brand-navySoft">Stock bajo</p><p className="text-2xl font-extrabold text-amber-600">{low.length}</p></div>
        <div className="card-soft p-5"><p className="text-xs text-brand-navySoft">Unidades en stock</p><p className="text-2xl font-extrabold">{variants.reduce((s,v)=>s+v.stock,0)}</p></div>
      </div>
      {low.length>0 && <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm text-amber-800"><AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5"/><div><p className="font-medium">Alertas de stock bajo</p><p>{low.map(v=>`${prods.find(p=>p.id===v.productId)?.name} (${v.sku}): ${v.stock} und`).join(" · ")}</p></div></div>}
      <div className="card-soft p-5 overflow-x-auto">
        <h2 className="font-semibold text-brand-navy mb-4">Stock por variante</h2>
        <table className="w-full text-sm min-w-[640px]"><thead className="bg-brand-pink/20"><tr><th className="p-3 text-left">Producto</th><th className="p-3 text-left">SKU</th><th className="p-3 text-left">Talla/Color</th><th className="p-3 text-left">Stock</th><th className="p-3 text-left">Mínimo</th><th className="p-3 text-left">Acción</th></tr></thead>
          <tbody>{variants.map(v=><tr key={v.id} className="border-b border-brand-pink/20"><td className="p-3 font-medium max-w-[200px] truncate">{prods.find(p=>p.id===v.productId)?.name}</td><td className="p-3 text-brand-navySoft">{v.sku}</td><td className="p-3">{v.size} / {v.color}</td><td className="p-3"><Badge tone={v.stock<=v.minStock?"amber":"green"}>{v.stock}</Badge></td><td className="p-3">{v.minStock}</td><td className="p-3"><form action={updateStockAction} className="flex gap-1"><input type="hidden" name="id" value={v.id}/><input name="stock" type="number" min="0" defaultValue={v.stock} className="h-8 w-16 rounded-lg border border-input px-2 text-xs"/><input name="minStock" type="number" min="0" defaultValue={v.minStock} className="h-8 w-16 rounded-lg border border-input px-2 text-xs"/><Button type="submit" size="sm" variant="outline" className="h-8">Guardar</Button></form></td></tr>)}</tbody>
        </table>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Proveedores</h2><SupplierForm /><div className="mt-4 space-y-1">{sups.map(s=><div key={s.id} className="flex justify-between rounded-xl bg-brand-sky/30 px-3 py-2 text-sm"><span><b>{s.name}</b> <span className="text-brand-navySoft">{s.contactName||""}</span></span><span className="text-brand-navySoft text-xs">{s.phone}</span></div>)}</div></div>
        <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Órdenes de reabastecimiento</h2><PurchaseOrderForm suppliers={sups.map(s=>({id:s.id,name:s.name}))} variants={variants.map(v=>({id:v.id,label:`${prods.find(p=>p.id===v.productId)?.name} · ${v.sku}`}))} />
          <div className="mt-4 space-y-1">{pos.map(po=><div key={po.id} className="flex items-center justify-between rounded-xl bg-brand-lilac/30 px-3 py-2 text-sm"><span>{sups.find(s=>s.id===po.supplierId)?.name} · S/ {po.total} · {poItems.filter(i=>i.purchaseOrderId===po.id).reduce((s,i)=>s+i.quantity,0)} und</span><div className="flex items-center gap-2"><Badge tone={po.status==="received"?"green":"amber"}>{po.status}</Badge>{po.status!=="received" && <form action={receivePurchaseOrderAction}><input type="hidden" name="id" value={po.id}/><Button size="sm" variant="outline" type="submit">Recibir</Button></form>}</div></div>)}</div>
        </div>
      </div>
    </div>
  );
}
