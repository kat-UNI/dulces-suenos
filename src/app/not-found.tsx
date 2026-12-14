import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Baby } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page max-w-lg py-20 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-brand-pink/40 flex items-center justify-center text-brand-navy"><Baby className="h-8 w-8" /></div>
      <p className="mt-4 text-sm font-medium text-brand-pinkDark">404</p>
      <h1 className="text-2xl font-extrabold text-brand-navy">No encontramos esta página</h1>
      <p className="text-brand-navySoft mt-2">Puede que el enlace haya cambiado o el producto ya no esté disponible.</p>
      <Button className="mt-5" asChild><Link href="/">Volver al inicio</Link></Button>
    </div>
  );
}
