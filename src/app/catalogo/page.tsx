import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { getProducts, getCategories } from "@/lib/catalog";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function CatalogoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const filters = {
    q: typeof sp.q === "string" ? sp.q : undefined,
    category: typeof sp.category === "string" ? sp.category : undefined,
    age: typeof sp.age === "string" ? sp.age : undefined,
    min: typeof sp.min === "string" ? Number(sp.min) : undefined,
    max: typeof sp.max === "string" ? Number(sp.max) : undefined,
    color: typeof sp.color === "string" ? sp.color : undefined,
    size: typeof sp.size === "string" ? sp.size : undefined,
    sort: typeof sp.sort === "string" ? sp.sort : undefined,
  };
  const [products, categories] = await Promise.all([getProducts(filters), getCategories()]);
  const ages = ["0-3 meses","3-6 meses","6-12 meses","12-24 meses","0-6 meses","0-12 meses","0-24 meses","6-24 meses"];

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <p className="text-sm text-brand-pinkDark font-medium">Tienda</p>
        <h1 className="text-3xl font-extrabold text-brand-navy">Catálogo</h1>
        <p className="text-brand-navySoft mt-1">Encuentra todo lo que tu bebé necesita.</p>
      </div>

      <form className="card-soft p-4 mb-6 grid gap-3 md:grid-cols-6 items-end">
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-brand-navy">Buscar</label>
          <input name="q" defaultValue={filters.q} placeholder="Body, manta, biberón..." className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" />
        </div>
        <div>
          <label className="text-xs font-medium text-brand-navy">Categoría</label>
          <select name="category" defaultValue={filters.category || ""} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm">
            <option value="">Todas</option>
            {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-brand-navy">Edad</label>
          <select name="age" defaultValue={filters.age || ""} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm">
            <option value="">Todas</option>
            {ages.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-brand-navy">Orden</label>
          <select name="sort" defaultValue={filters.sort || "new"} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm">
            <option value="new">Más nuevos</option>
            <option value="price_asc">Precio: menor a mayor</option>
            <option value="price_desc">Precio: mayor a menor</option>
          </select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="w-full">Filtrar</Button>
          <Button type="button" variant="outline" asChild><Link href="/catalogo">Limpiar</Link></Button>
        </div>
        <div className="md:col-span-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><label className="text-xs font-medium text-brand-navy">Precio mín (S/)</label><input name="min" type="number" min="0" defaultValue={filters.min} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
          <div><label className="text-xs font-medium text-brand-navy">Precio máx (S/)</label><input name="max" type="number" min="0" defaultValue={filters.max} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
          <div><label className="text-xs font-medium text-brand-navy">Color</label><input name="color" defaultValue={filters.color} placeholder="Rosa, celeste..." className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
          <div><label className="text-xs font-medium text-brand-navy">Talla</label><input name="size" defaultValue={filters.size} placeholder="RN, 0-3M..." className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
        </div>
      </form>

      <p className="text-sm text-brand-navySoft mb-4">{products.length} producto(s)</p>
      {products.length === 0 ? (
        <div className="card-soft p-10 text-center text-brand-navySoft">No encontramos productos con esos filtros. <Link href="/catalogo" className="text-brand-pinkDark font-medium underline">Ver todo</Link></div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => {
            const minPrice = Math.min(...p.variants.map(v => Number(v.price)));
            return <ProductCard key={p.id} product={{ id:p.id, name:p.name, slug:p.slug, basePrice:p.basePrice, ageRange:p.ageRange, image:p.images[0]?.url || "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&q=80", category:p.category.name, featured:p.featured, minVariantPrice:minPrice }} />;
          })}
        </div>
      )}
    </div>
  );
}
