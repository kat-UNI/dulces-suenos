import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { babies, addresses, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { AccountNav } from "@/components/account/nav";
import { BabyForm, AddressForm } from "@/components/account/forms";
import { logoutAction, deleteBabyAction, deleteAddressAction } from "@/actions/account";
import { formatPEN } from "@/lib/utils";
import { orders } from "@/db/schema";

export const metadata = { title: "Mi cuenta" };
export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/cuenta/ingresar");
  const [user] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  const babiesList = await db.select().from(babies).where(eq(babies.userId, session.user.id)).orderBy(desc(babies.createdAt));
  const addressesList = await db.select().from(addresses).where(eq(addresses.userId, session.user.id)).orderBy(desc(addresses.createdAt));
  const recentOrders = await db.select().from(orders).where(eq(orders.userId, session.user.id)).orderBy(desc(orders.createdAt)).limit(5);
  return (
    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <AccountNav name={user?.name || session.user.email || ""} email={session.user.email || ""} role={(user as any)?.role} />
        <div className="space-y-6">
          <div className="card-soft p-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div><h1 className="text-2xl font-extrabold text-brand-navy">Hola, {(user?.name || "").split(" ")[0]} 👋</h1><p className="text-sm text-brand-navySoft mt-1">Aquí puedes gestionar tu información.</p></div>
              <form action={logoutAction}><button className="rounded-full border border-brand-pink/40 px-4 py-2 text-sm font-medium hover:bg-brand-pink/20">Cerrar sesión</button></form>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card-soft p-6">
              <h2 className="font-semibold text-brand-navy mb-3">Datos de mi bebé</h2>
              {babiesList.length === 0 ? <p className="text-sm text-brand-navySoft mb-3">Aún no agregaste datos.</p> : (
                <div className="space-y-2 mb-4">{babiesList.map(b => <div key={b.id} className="flex items-center justify-between rounded-xl bg-brand-pink/20 px-3 py-2 text-sm"><span><b>{b.name}</b> {b.birthDate && <span className="text-brand-navySoft">· {b.birthDate}</span>}</span><form action={deleteBabyAction}><input type="hidden" name="id" value={b.id}/><button className="text-red-400 hover:text-red-600 text-xs">Eliminar</button></form></div>)}</div>
              )}
              <BabyForm />
            </div>
            <div className="card-soft p-6">
              <h2 className="font-semibold text-brand-navy mb-3">Mis direcciones</h2>
              {addressesList.length === 0 ? <p className="text-sm text-brand-navySoft mb-3">Aún no agregaste direcciones.</p> : (
                <div className="space-y-2 mb-4">{addressesList.map(a => <div key={a.id} className="flex items-start justify-between rounded-xl bg-brand-sky/30 px-3 py-2 text-sm"><span><b>{a.label}</b> · {a.line1}, {a.district} {a.isDefault && <span className="text-[10px] bg-brand-pinkDark text-white px-2 py-0.5 rounded-full ml-1">Principal</span>}</span><form action={deleteAddressAction}><input type="hidden" name="id" value={a.id}/><button className="text-red-400 hover:text-red-600 text-xs">Eliminar</button></form></div>)}</div>
              )}
              <AddressForm />
            </div>
          </div>
          <div className="card-soft p-6">
            <h2 className="font-semibold text-brand-navy mb-3">Últimos pedidos</h2>
            {recentOrders.length === 0 ? <p className="text-sm text-brand-navySoft">Aún no realizas pedidos.</p> : (
              <div className="space-y-2">{recentOrders.map(o => <a href={`/pedido/${o.code}`} key={o.id} className="flex justify-between rounded-xl border border-brand-pink/20 px-3 py-2 text-sm hover:bg-brand-pink/10"><span>{o.code} · {o.status}</span><b>{formatPEN(o.total)}</b></a>)}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
