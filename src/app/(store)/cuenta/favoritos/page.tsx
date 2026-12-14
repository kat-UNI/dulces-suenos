import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { favorites, products, productImages, productVariants } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { AccountNav } from "@/components/account/nav";
import { ProductCard } from "@/components/products/product-card";
import Link from "next/link";
import { Heart } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function FavoritosPage() {
  const session = await auth(); if (!session?.user?.id) redirect("/cuenta/ingresar");
  const favs = await db.select().from(favorites).where(eq(favorites.userId, session.user.id));
  const ids = favs.map(f=>f.productId);
  let list:any[] = [];
  if (ids.length) {
    const prods = await db.select().from(products).where(inArray(products.id, ids));
    const imgs = await db.select().from(productImages);
    const vars = await db.select().from(productVariants);
    list = prods.map(p => ({ ...p, images: imgs.filter(i=>i.productId===p.id), variants: vars.filter(v=>v.productId===p.id), category: {name:"Producto"} }));
  }
  return (
    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <AccountNav name={session.user.name || ""} email={session.user.email || ""} />
        <div>
          <h1 className="text-2xl font-extrabold text-brand-navy mb-5">Mis favoritos</h1>
          {list.length === 0 ? <div className="card-soft p-10 text-center text-brand-navySoft"><Heart className="h-10 w-10 mx-auto mb-3 text-brand-pinkDark"/>Aún no guardaste favoritos. <Link href="/catalogo" className="text-brand-pinkDark underline">Ver productos</Link></div> : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{list.map(p => {
              const minPrice = Math.min(...p.variants.map((v:any)=>Number(v.price)));
              return <ProductCard key={p.id} product={{ id:p.id,name:p.name,slug:p.slug,basePrice:p.basePrice,ageRange:p.ageRange,image:p.images[0]?.url||"",category:"Producto",minVariantPrice:minPrice }} />;
            })}</div>
          )}
        </div>
      </div>
    </div>
  );
}
