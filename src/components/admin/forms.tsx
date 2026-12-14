"use client";
import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { createCampaignAction, createSupplierAction, createPurchaseOrderAction, upsertProductAction, addVariantAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";

function Submit({ label, variant="default" }: { label:string; variant?:any }) { const {pending} = useFormStatus(); return <Button size="sm" type="submit" variant={variant} disabled={pending}>{pending?"...":label}</Button>; }

export function ProductForm({ categories }: { categories:{id:string;name:string}[] }) {
  const [state, action] = useFormState(upsertProductAction, { error:"" } as any);
  return <form action={action} className="grid gap-3 sm:grid-cols-2">
    <input name="name" required minLength={2} placeholder="Nombre del producto" className="h-10 rounded-xl border border-input bg-white px-3 text-sm sm:col-span-2" />
    <select name="categoryId" required className="h-10 rounded-xl border border-input bg-white px-3 text-sm"><option value="">Categoría</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
    <input name="basePrice" required type="number" step="0.01" min="0" placeholder="Precio base (S/)" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="brand" placeholder="Marca" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="ageRange" placeholder="Edad (ej. 0-3 meses)" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="material" placeholder="Material" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <textarea name="description" required minLength={10} placeholder="Descripción" className="rounded-xl border border-input bg-white p-3 text-sm sm:col-span-2" rows={2} />
    <input name="imageUrl" placeholder="URL de imagen principal (Vercel Blob)" className="h-10 rounded-xl border border-input bg-white px-3 text-sm sm:col-span-2" />
    <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="featured" /> Destacado</label>
    <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isActive" defaultChecked /> Activo</label>
    {state?.error && <p className="text-sm text-red-600 sm:col-span-2">{state.error}</p>}
    <div className="sm:col-span-2"><Submit label="Crear producto" /></div>
  </form>;
}

export function VariantForm({ products }: { products:{id:string;name:string}[] }) {
  const [state, action] = useFormState(addVariantAction, { error:"" } as any);
  return <form action={action} className="grid gap-3 sm:grid-cols-3">
    <select name="productId" required className="h-10 rounded-xl border border-input bg-white px-3 text-sm sm:col-span-3"><option value="">Producto</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
    <input name="sku" required placeholder="SKU" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="size" placeholder="Talla" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="color" placeholder="Color" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="colorHex" placeholder="#F7D9E3" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="price" required type="number" step="0.01" placeholder="Precio" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <div className="grid grid-cols-2 gap-2"><input name="stock" required type="number" min="0" placeholder="Stock" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" /><input name="minStock" required type="number" min="0" defaultValue="3" placeholder="Mín" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" /></div>
    {state?.error && <p className="text-sm text-red-600 sm:col-span-3">{state.error}</p>}
    <div className="sm:col-span-3"><Submit label="Agregar variante" /></div>
  </form>;
}

export function SupplierForm() {
  const [, action] = useFormState(createSupplierAction, { error:"" } as any);
  return <form action={action} className="grid gap-3 sm:grid-cols-2">
    <input name="name" required placeholder="Nombre proveedor" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="contactName" placeholder="Contacto" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="phone" placeholder="Celular" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="email" type="email" placeholder="Correo" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="address" placeholder="Dirección" className="h-10 rounded-xl border border-input bg-white px-3 text-sm sm:col-span-2" />
    <div className="sm:col-span-2"><Submit label="Agregar proveedor" /></div>
  </form>;
}

export function PurchaseOrderForm({ suppliers, variants }: { suppliers:{id:string;name:string}[]; variants:{id:string;label:string}[] }) {
  const [, action] = useFormState(createPurchaseOrderAction, { error:"" } as any);
  return <form action={action} className="grid gap-3 sm:grid-cols-2">
    <select name="supplierId" required className="h-10 rounded-xl border border-input bg-white px-3 text-sm"><option value="">Proveedor</option>{suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>
    <select name="variantId" required className="h-10 rounded-xl border border-input bg-white px-3 text-sm"><option value="">Producto/variante</option>{variants.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select>
    <input name="quantity" required type="number" min="1" placeholder="Cantidad" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="unitCost" required type="number" step="0.01" placeholder="Costo unitario" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <input name="notes" placeholder="Notas" className="h-10 rounded-xl border border-input bg-white px-3 text-sm sm:col-span-2" />
    <div className="sm:col-span-2"><Submit label="Crear orden" /></div>
  </form>;
}

export function CampaignForm() {
  const [, action] = useFormState(createCampaignAction, { error:"" } as any);
  return <form action={action} className="grid gap-3 sm:grid-cols-2">
    <input name="name" required placeholder="Nombre campaña" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
    <select name="segment" className="h-10 rounded-xl border border-input bg-white px-3 text-sm"><option value="all">Todos los clientes</option><option value="0-6m">Bebés 0-6 meses</option><option value="6-12m">Bebés 6-12 meses</option><option value="1-2y">Bebés 1-2 años</option></select>
    <input name="subject" required placeholder="Asunto" className="h-10 rounded-xl border border-input bg-white px-3 text-sm sm:col-span-2" />
    <textarea name="body" required placeholder="Contenido del correo (HTML permitido)" className="rounded-xl border border-input bg-white p-3 text-sm sm:col-span-2" rows={3} />
    <div className="sm:col-span-2"><Submit label="Crear campaña" /></div>
  </form>;
}

export function ImageUploadForm() {
  const [msg, setMsg] = useState("");
  return <form action={async fd => {
    const res = await fetch("/api/upload", { method:"POST", body: fd });
    const json = await res.json();
    setMsg(json.url ? `URL: ${json.url}` : json.error || "Error");
  }} className="space-y-2">
    <input type="file" name="file" accept="image/*" className="block w-full text-xs" />
    <Submit label="Subir a Vercel Blob" variant="outline" />
    {msg && <p className="text-[11px] break-all text-brand-navySoft">{msg}</p>}
  </form>;
}
