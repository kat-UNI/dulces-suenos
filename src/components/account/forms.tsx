"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { addBabyAction, addAddressAction } from "@/actions/account";

function Submit({ label }: { label: string }) { const { pending } = useFormStatus(); return <Button type="submit" size="sm" disabled={pending}>{pending?"...":label}</Button>; }

export function BabyForm() {
  const [open, setOpen] = useState(false);
  return open ? (
    <form action={async fd => { await addBabyAction(null, fd); setOpen(false); }} className="space-y-3 rounded-xl bg-white p-3 border border-brand-pink/20">
      <input name="name" required placeholder="Nombre del bebé" className="h-9 w-full rounded-lg border border-input px-3 text-sm" />
      <div className="grid grid-cols-2 gap-2"><input name="birthDate" type="date" className="h-9 w-full rounded-lg border border-input px-2 text-sm" /><select name="sex" className="h-9 w-full rounded-lg border border-input px-2 text-sm"><option value="">Sexo</option><option value="F">Niña</option><option value="M">Niño</option></select></div>
      <div className="flex gap-2"><Submit label="Guardar" /><Button type="button" size="sm" variant="ghost" onClick={()=>setOpen(false)}>Cancelar</Button></div>
    </form>
  ) : <Button size="sm" variant="outline" onClick={()=>setOpen(true)}>+ Agregar bebé</Button>;
}

export function AddressForm() {
  const [open, setOpen] = useState(false);
  return open ? (
    <form action={async fd => { await addAddressAction(null, fd); setOpen(false); }} className="space-y-2 rounded-xl bg-white p-3 border border-brand-pink/20">
      <div className="grid grid-cols-2 gap-2">
        <input name="label" required placeholder="Etiqueta (Casa)" className="h-9 rounded-lg border border-input px-3 text-sm" />
        <input name="recipient" required placeholder="Destinatario" className="h-9 rounded-lg border border-input px-3 text-sm" />
        <input name="phone" required placeholder="Celular" className="h-9 rounded-lg border border-input px-3 text-sm" />
        <input name="line1" required placeholder="Dirección" className="h-9 rounded-lg border border-input px-3 text-sm" />
        <input name="district" required defaultValue="Huaral" className="h-9 rounded-lg border border-input px-3 text-sm" />
        <input name="reference" placeholder="Referencia" className="h-9 rounded-lg border border-input px-3 text-sm" />
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isDefault" /> Establecer como principal</label>
      <div className="flex gap-2"><Submit label="Guardar" /><Button type="button" size="sm" variant="ghost" onClick={()=>setOpen(false)}>Cancelar</Button></div>
    </form>
  ) : <Button size="sm" variant="outline" onClick={()=>setOpen(true)}>+ Agregar dirección</Button>;
}
