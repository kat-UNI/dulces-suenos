import { LoginForm } from "@/components/auth/forms";
import Link from "next/link";
import { Baby } from "lucide-react";

export const metadata = { title: "Ingresar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  return (
    <div className="container-page max-w-md py-14">
      <div className="card-soft p-8">
        <div className="flex items-center gap-2 mb-6 font-extrabold text-brand-navy"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-pink"><Baby className="h-5 w-5" /></span> Dulces Sueños</div>
        <h1 className="text-2xl font-extrabold text-brand-navy">¡Hola de nuevo!</h1>
        <p className="text-sm text-brand-navySoft mb-6">Ingresa para ver tus pedidos y favoritos.</p>
        <LoginForm callbackUrl={callbackUrl} />
        <p className="mt-6 text-center text-sm text-brand-navySoft">¿No tienes cuenta? <Link href="/cuenta/registro" className="font-semibold text-brand-pinkDark underline">Regístrate</Link></p>
        <p className="mt-3 text-center text-[11px] text-brand-navySoft">Demo admin: admin@dulcessuenos.pe / Admin123!</p>
      </div>
    </div>
  );
}
