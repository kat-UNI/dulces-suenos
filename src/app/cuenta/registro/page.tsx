import { RegisterForm } from "@/components/auth/forms";
import Link from "next/link";

export const metadata = { title: "Crear cuenta" };
export default function RegistroPage() {
  return (
    <div className="container-page max-w-md py-14">
      <div className="card-soft p-8">
        <h1 className="text-2xl font-extrabold text-brand-navy">Crea tu cuenta</h1>
        <p className="text-sm text-brand-navySoft mb-6">Guarda tus favoritos y sigue tus pedidos.</p>
        <RegisterForm />
        <p className="mt-6 text-center text-sm text-brand-navySoft">¿Ya tienes cuenta? <Link href="/cuenta/ingresar" className="font-semibold text-brand-pinkDark underline">Ingresa</Link></p>
      </div>
    </div>
  );
}
