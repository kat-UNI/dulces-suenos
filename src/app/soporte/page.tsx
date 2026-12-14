import { SoporteContent } from "@/components/support/content";
export const metadata = { title: "Soporte y ayuda" };
export default function SoportePage() {
  return (
    <div className="container-page py-10">
      <div className="mb-8"><p className="text-sm text-brand-pinkDark font-medium">Estamos para ayudarte</p><h1 className="text-3xl font-extrabold text-brand-navy">Soporte</h1><p className="text-brand-navySoft mt-1">Resuelve tus dudas o solicita una devolución.</p></div>
      <SoporteContent />
    </div>
  );
}
