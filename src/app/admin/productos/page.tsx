import { db } from "@/db";
import { products, categories, productImages, productVariants } from "@/db/schema";
import { desc } from "drizzle-orm";
import { ProductForm, VariantForm, ImageUploadForm } from "@/components/admin/forms";
import { deleteProductAction } from "@/actions/admin";
import { formatPEN } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function AdminProductosPage() {
  const [list, cats, imgs, vars] = await Promise.all([
    db.select().from(products).orderBy(desc(products.createdAt)),
    db.select().from(categories),
    db.select().from(productImages),
    db.select().from(productVariants),
  ]);
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Nuevo producto</h2><ProductForm categories={cats} /></div>
        <div className="space-y-6">
          <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Agregar variante</h2><VariantForm products={list.map(p=>({id:p.id,name:p.name}))} /></div>
          <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Subir imagen a Vercel Blob</h2><ImageUploadForm /></div>
        </div>
      </div>
      <div className="card-soft p-5 overflow-x-auto">
        <h2 className="font-semibold text-brand-navy mb-4">Productos ({list.length})</h2>
        <table className="w-full text-sm min-w-[640px]"><thead className="bg-brand-pink/20"><tr><th className="p-3 text-left">Producto</th><th className="p-3 text-left">Categoría</th><th className="p-3 text-left">Precio</th><th className="p-3 text-left">Variantes</th><th className="p-3 text-left">Estado</th><th className="p-3 text-left">Acciones</th></tr></thead>
          <tbody>{list.map(p=>{ const variants=vars.filter(v=>v.productId===p.id); const cat=cats.find(c=>c.id===p.categoryId); return <tr key={p.id} className="border-b border-brand-pink/20"><td className="p-3"><div className="flex items-center gap-2">{imgs.find(i=>i.productId===p.id) && <Image src={imgs.find(i=>i.productId===p.id)!.url} width={36} height={36} unoptimized className="h-9 w-9 rounded-lg object-cover bg-brand-sand" alt=""/>}<span className="font-medium">{p.name}</span></div></td><td className="p-3 text-brand-navySoft">{cat?.name}</td><td className="p-3">{formatPEN(Math.min(...variants.map(v=>Number(v.price)), Number(p.basePrice)))}</td><td className="p-3">{variants.length}</td><td className="p-3"><Badge tone={p.isActive?"green":"amber"}>{p.isActive?"Activo":"Inactivo"}</Badge></td><td className="p-3"><div className="flex gap-2"><a href={`/producto/${p.slug}`} className="p-1.5 rounded-lg bg-brand-pink/30"><Pencil className="h-3.5 w-3.5"/></a><form action={deleteProductAction}><input type="hidden" name="id" value={p.id}/><button className="p-1.5 rounded-lg bg-red-50 text-red-500"><Trash2 className="h-3.5 w-3.5"/></button></form></div></td></tr>;})}</tbody>
        </table>
      </div>
    </div>
  );
}
