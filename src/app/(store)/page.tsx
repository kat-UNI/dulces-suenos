import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star, ShieldCheck, Truck, Gift, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/product-card";
import { getFeaturedProducts, getCategories } from "@/lib/catalog";


export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, categories] = await Promise.all([getFeaturedProducts(), getCategories()]);
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-pink/40 via-brand-cream to-brand-sky/40">
        <div className="container-page grid items-center gap-8 py-14 md:py-20 lg:grid-cols-2">
          <div className="animate-fade-up">
            <span className="inline-flex items-center rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand-navy shadow-sm">Tienda para bebé en Huaral, Perú</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-brand-navy sm:text-5xl">
              Todo para los <span className="text-brand-pinkDark">dulces sueños</span> de tu bebé
            </h1>
            <p className="mt-4 max-w-lg text-lg text-brand-navySoft">Ropa suave, accesorios tiernos y esenciales de calidad para acompañar cada momento especial.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="lg" asChild><Link href="/catalogo">Ver catálogo <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button size="lg" variant="outline" asChild><Link href="/canastilla">Armar canastilla</Link></Button>
            </div>
            <div className="mt-8 flex gap-6 text-sm text-brand-navySoft">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand-pinkDark" />Compra segura</div>
              <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-brand-pinkDark" />Envíos a Lima</div>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rounded-full bg-brand-lilac/40 blur-2xl" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
              <Image src="https://images.unsplash.com/photo-1519689680058-324335c77eba?w=900&q=80" alt="Bebé durmiendo plácidamente" fill className="object-cover" priority />
            </div>
            <div className="absolute -left-2 bottom-8 rounded-2xl bg-white p-4 shadow-lg">
              <p className="text-xs text-brand-navySoft">Favorito de mamás</p>
              <div className="flex items-center gap-1 text-brand-pinkDark"><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><span className="ml-1 text-sm font-semibold text-brand-navy">5.0</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Truck, title: "Envío confiable", text: "A Huaral y todo el Perú" },
            { icon: ShieldCheck, title: "Calidad suave", text: "Materiales seguros para bebé" },
            { icon: Gift, title: "Canastillas", text: "El regalo perfecto" },
            { icon: HeartHandshake, title: "Atención cercana", text: "Te asesoramos por WhatsApp" },
          ].map((f) => (
            <div key={f.title} className="card-soft p-5 flex gap-4 items-start">
              <div className="rounded-2xl bg-brand-pink/40 p-3 text-brand-navy"><f.icon className="h-5 w-5" /></div>
              <div><p className="font-semibold text-brand-navy">{f.title}</p><p className="text-sm text-brand-navySoft">{f.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-4">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div><p className="text-sm font-medium text-brand-pinkDark">Explora</p><h2 className="text-2xl font-extrabold text-brand-navy">Categorías</h2></div>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {categories.map((c) => (
            <Link key={c.id} href={`/catalogo?category=${c.slug}`} className="group card-soft overflow-hidden">
              <div className="relative aspect-[4/5] bg-brand-sand">
                <Image src={c.imageUrl || "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=600&q=80"} alt={c.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/50 to-transparent" />
                <span className="absolute bottom-3 left-3 font-semibold text-white">{c.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div><p className="text-sm font-medium text-brand-pinkDark">Lo más querido</p><h2 className="text-2xl font-extrabold text-brand-navy">Productos destacados</h2></div>
          <Link href="/catalogo" className="text-sm font-semibold text-brand-navy hover:text-brand-pinkDark">Ver todo →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => {
            const minPrice = Math.min(...p.variants.map(v => Number(v.price)));
            return <ProductCard key={p.id} product={{ id:p.id, name:p.name, slug:p.slug, basePrice:p.basePrice, ageRange:p.ageRange, image:p.images[0]?.url || "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&q=80", category:p.category.name, featured:p.featured, minVariantPrice: minPrice }} />;
          })}
        </div>
      </section>

      <section className="container-page pb-4">
        <div className="rounded-3xl bg-brand-lilac/40 p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold text-brand-navy">Arma una canastilla de regalo</h2>
            <p className="mt-2 text-brand-navySoft max-w-xl">Elige los productos, agrega una tarjeta con mensaje y sorprende a una familia especial.</p>
          </div>
          <Button size="lg" asChild><Link href="/canastilla">Crear canastilla <Gift className="h-4 w-4" /></Link></Button>
        </div>
      </section>
    </div>
  );
}
