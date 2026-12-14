import Link from "next/link";
import { Baby, Instagram, Facebook, MapPin, Phone, Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-brand-pink/30 bg-white/70">
      <div className="container-page grid gap-8 py-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-extrabold text-brand-navy mb-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-pink"><Baby className="h-5 w-5" /></span>
            <span>Dulces <span className="text-brand-pinkDark">Sueños</span></span>
          </div>
          <p className="text-sm text-brand-navySoft">Tienda especializada en ropa, accesorios y productos para bebé. Hecho con amor en Huaral, Perú.</p>
          <div className="mt-4 flex gap-3 text-brand-navySoft">
            <a href="#" aria-label="Instagram" className="hover:text-brand-pinkDark"><Instagram className="h-5 w-5" /></a>
            <a href="#" aria-label="Facebook" className="hover:text-brand-pinkDark"><Facebook className="h-5 w-5" /></a>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Tienda</h4>
          <ul className="space-y-2 text-sm text-brand-navySoft">
            <li><Link href="/catalogo" className="hover:text-brand-navy">Catálogo</Link></li>
            <li><Link href="/catalogo?category=ropa" className="hover:text-brand-navy">Ropa</Link></li>
            <li><Link href="/catalogo?category=accesorios" className="hover:text-brand-navy">Accesorios</Link></li>
            <li><Link href="/canastilla" className="hover:text-brand-navy">Canastilla de regalo</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Ayuda</h4>
          <ul className="space-y-2 text-sm text-brand-navySoft">
            <li><Link href="/soporte" className="hover:text-brand-navy">Preguntas frecuentes</Link></li>
            <li><Link href="/soporte#tallas" className="hover:text-brand-navy">Guía de tallas</Link></li>
            <li><Link href="/soporte#devoluciones" className="hover:text-brand-navy">Devoluciones</Link></li>
            <li><Link href="/pedido/seguimiento" className="hover:text-brand-navy">Seguir mi pedido</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Contacto</h4>
          <ul className="space-y-2 text-sm text-brand-navySoft">
            <li className="flex gap-2"><MapPin className="h-4 w-4 mt-0.5 text-brand-pinkDark" />Huaral, Lima, Perú</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 mt-0.5 text-brand-pinkDark" />+51 987 654 321</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 mt-0.5 text-brand-pinkDark" />hola@dulcessuenos.pe</li>
          </ul>
          <p className="mt-3 text-xs text-brand-navySoft">Recojo en tienda disponible · Envíos a Lima y provincias</p>
        </div>
      </div>
      <div className="border-t border-brand-pink/20 py-4 text-center text-xs text-brand-navySoft">
        © {new Date().getFullYear()} Dulces Sueños. Proyecto académico de Cloud Computing - UNJFSC.
      </div>
    </footer>
  );
}
