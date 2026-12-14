"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Search, Truck } from "lucide-react";

export default function SeguimientoPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  return (
    <div className="container-page max-w-xl py-14">
      <div className="card-soft p-8">
        <div className="mx-auto w-14 h-14 rounded-full bg-brand-sky/50 flex items-center justify-center text-brand-navy"><Truck className="h-7 w-7" /></div>
        <h1 className="text-2xl font-extrabold text-brand-navy text-center mt-4">Sigue tu pedido</h1>
        <p className="text-sm text-brand-navySoft text-center mb-6">Ingresa el código que recibiste al confirmar tu compra.</p>
        <form onSubmit={e => {
          e.preventDefault();
          const clean = code.trim();
          if (!clean) { setError("Ingresa un código válido."); return; }
          router.push(`/pedido/${encodeURIComponent(clean)}`);
        }} className="space-y-3">
          <input value={code} onChange={e => { setCode(e.target.value); setError(""); }} placeholder="DS-2026-0001" className="h-11 w-full rounded-xl border border-input bg-white px-4 text-sm" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" size="lg" className="w-full"><Search className="h-4 w-4" /> Buscar pedido</Button>
        </form>
        <p className="mt-5 text-center text-xs text-brand-navySoft">¿No tienes tu código? <Link href="/soporte" className="text-brand-pinkDark font-medium underline">Escríbenos por soporte</Link></p>
      </div>
    </div>
  );
}
