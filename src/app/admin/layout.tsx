import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Package, ClipboardList, Warehouse, Users, Megaphone, Store, LifeBuoy, LogOut } from "lucide-react";
import { logoutAction } from "@/actions/account";
import { db } from "@/db";
import { supportTickets } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") redirect("/");
  const openTickets = await db.select().from(supportTickets).where(eq(supportTickets.status, "open"));
  const links = [
    { href:"/admin", label:"Dashboard", icon:LayoutDashboard },
    { href:"/admin/productos", label:"Productos", icon:Package },
    { href:"/admin/pedidos", label:"Pedidos", icon:ClipboardList },
    { href:"/admin/inventario", label:"Inventario", icon:Warehouse },
    { href:"/admin/clientes", label:"Clientes", icon:Users },
    { href:"/admin/campanas", label:"Campañas", icon:Megaphone },
  ];
  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm text-brand-pinkDark font-medium">Panel privado</p><h1 className="text-2xl font-extrabold text-brand-navy">Administración Dulces Sueños</h1></div>
        <div className="flex items-center gap-2"><Link href="/" className="rounded-full border border-brand-pink/40 px-4 py-2 text-sm hover:bg-brand-pink/20 inline-flex items-center gap-1"><Store className="h-4 w-4"/>Ver tienda</Link><form action={logoutAction}><button className="rounded-full bg-brand-navy text-white px-4 py-2 text-sm inline-flex items-center gap-1"><LogOut className="h-4 w-4"/>Salir</button></form></div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside>
          <nav className="card-soft p-3 space-y-1">{links.map(l=><Link key={l.href} href={l.href} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-brand-navySoft hover:bg-brand-pink/20 hover:text-brand-navy"><span className="flex items-center gap-2"><l.icon className="h-4 w-4"/>{l.label}</span>{l.href==="/admin" && openTickets.length>0 && <span className="rounded-full bg-red-100 text-red-700 text-[10px] px-2 py-0.5">{openTickets.length}</span>}</Link>)}</nav>
          <div className="mt-3 card-soft p-4 text-xs text-brand-navySoft flex gap-2 items-start"><LifeBuoy className="h-5 w-5 flex-shrink-0 text-brand-pinkDark"/><span>{openTickets.length} ticket(s) de soporte abiertos.</span></div>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}
