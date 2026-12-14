"use client";
import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { loginAction, registerAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { signIn } from "next-auth/react";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "Un momento..." : label}</Button>;
}

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action] = useFormState(loginAction, { error: "" } as any);
  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl || "/cuenta/perfil"} />
        <div><label className="text-xs font-medium">Correo</label><input name="email" type="email" required className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" placeholder="tucorreo@ejemplo.com" /></div>
        <div><label className="text-xs font-medium">Contraseña</label><input name="password" type="password" required minLength={6} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
        {state?.error && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-2">{state.error}</p>}
        <Submit label="Ingresar" />
      </form>
      <div className="flex items-center gap-3 text-xs text-brand-navySoft"><span className="flex-1 h-px bg-brand-pink/30" />o continúa con<span className="flex-1 h-px bg-brand-pink/30" /></div>
      <Button variant="outline" size="lg" className="w-full" onClick={() => signIn("google", { callbackUrl: callbackUrl || "/cuenta/perfil" })}>Google</Button>
    </div>
  );
}

export function RegisterForm() {
  const [state, action] = useFormState(registerAction, { error: "" } as any);
  const [ok, setOk] = useState(false);
  if (ok) return <div className="text-center"><p className="text-emerald-700 font-medium">¡Cuenta creada! Ahora inicia sesión.</p><Button className="mt-4" asChild><Link href="/cuenta/ingresar">Ir a ingresar</Link></Button></div>;
  return (
    <form action={async (fd) => { const r = await action(fd); if ((r as any)?.ok) setOk(true); }} className="space-y-4">
      <div><label className="text-xs font-medium">Nombre</label><input name="name" required minLength={2} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
      <div><label className="text-xs font-medium">Correo</label><input name="email" type="email" required className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
      <div><label className="text-xs font-medium">Contraseña</label><input name="password" type="password" required minLength={6} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
      {state?.error && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-2">{state.error}</p>}
      <Submit label="Crear cuenta" />
    </form>
  );
}
