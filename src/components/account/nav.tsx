"use client";
import Link from "next/link";
import { User, Heart, Package, LayoutDashboard } from "lucide-react";
export function AccountNav({ name, email, role }: { name:string; email:string; role?:string }) {
  const links = [
    { href:"/cuenta/perfil", label:"Mi perfil", icon:User },
    { href:"/cuenta/pedidos", label:"Mis pedidos", icon:Package },
    { href:"/cuenta/favoritos", label:"Favoritos", icon:Heart },
  ];
  return (
    <aside className="card-soft p-4 h-fit">
      <div className="mb-4 pb-4 border-b border-brand-pink/20">
        <p className="font-semibold text-brand-navy">{name}</p>
        <p className="text-xs text-brand-navySoft truncate">{email}</p>
      </div>
      <nav className="space-y-1">
        {links.map(l => <Link key={l.href} href={l.href} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-brand-navySoft hover:bg-brand-pink/20 hover:text-brand-navy"><l.icon className="h-4 w-4"/>{l.label}</Link>)}
        {role === "admin" && <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-brand-pinkDark hover:bg-brand-pink/20 font-medium"><LayoutDashboard className="h-4 w-4"/>Panel administrador</Link>}
      </nav>
    </aside>
  );
}
