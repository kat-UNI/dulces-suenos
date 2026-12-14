"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="container-page max-w-lg py-20 text-center">
      <div className="mx-auto w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-700"><AlertTriangle className="h-7 w-7" /></div>
      <h1 className="text-2xl font-extrabold text-brand-navy mt-4">Algo salió mal</h1>
      <p className="text-brand-navySoft mt-2">No pudimos cargar esta sección. Inténtalo nuevamente.</p>
      <Button className="mt-5" onClick={reset}>Reintentar</Button>
    </div>
  );
}
