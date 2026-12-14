"use client";
import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { submitTicketAction } from "@/actions/support";
import { Button } from "@/components/ui/button";
import { MessageCircle, Mail, HelpCircle, Ruler, RotateCcw, Truck } from "lucide-react";

function Submit() { const {pending} = useFormStatus(); return <Button type="submit" size="lg" disabled={pending}>{pending?"Enviando...":"Enviar mensaje"}</Button>; }

const faqs = [
  { q:"¿Hacen envíos a todo el Perú?", a:"Sí. Enviamos a Huaral, Lima y provincias. Envío gratis desde S/ 150; fuera de Huaral el costo se calcula según el destino." },
  { q:"¿Puedo recoger en tienda?", a:"Sí, selecciona 'Recojo en tienda' en el checkout. Te avisamos por correo cuando tu pedido esté listo (24-48h)." },
  { q:"¿Qué métodos de pago aceptan?", a:"Yape, Plin, tarjeta (simulado integrable con Culqi/Mercado Pago) y pago al recoger en tienda." },
  { q:"¿Cómo hago una devolución?", a:"Escríbenos mediante el formulario con tu código de pedido. Aceptamos devoluciones dentro de los 7 días tras la entrega, en productos sin uso." },
];

export function SoporteContent() {
  const [state, action] = useFormState(submitTicketAction, { error: "" } as any);
  const [ok, setOk] = useState(false);
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "51987654321";
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3 mb-10">
        <a href={`https://wa.me/${wa}?text=${encodeURIComponent("Hola Dulces Sueños, necesito ayuda con mi pedido")}`} target="_blank" className="card-soft p-5 flex gap-3 items-center hover:shadow-md transition"><span className="rounded-2xl bg-emerald-100 p-3"><MessageCircle className="h-5 w-5 text-emerald-700"/></span><div><p className="font-semibold text-brand-navy">WhatsApp</p><p className="text-sm text-brand-navySoft">Respuesta rápida</p></div></a>
        <a href="mailto:hola@dulcessuenos.pe" className="card-soft p-5 flex gap-3 items-center hover:shadow-md transition"><span className="rounded-2xl bg-brand-pink/40 p-3"><Mail className="h-5 w-5"/></span><div><p className="font-semibold text-brand-navy">Correo</p><p className="text-sm text-brand-navySoft">hola@dulcessuenos.pe</p></div></a>
        <a href="#formulario" className="card-soft p-5 flex gap-3 items-center hover:shadow-md transition"><span className="rounded-2xl bg-brand-lilac/50 p-3"><HelpCircle className="h-5 w-5"/></span><div><p className="font-semibold text-brand-navy">Formulario</p><p className="text-sm text-brand-navySoft">Devoluciones y soporte</p></div></a>
      </div>

      <section className="mb-10">
        <h2 className="text-xl font-extrabold text-brand-navy mb-4">Preguntas frecuentes</h2>
        <div className="space-y-3">{faqs.map(f => <details key={f.q} className="card-soft p-4"><summary className="font-medium text-brand-navy cursor-pointer">{f.q}</summary><p className="mt-2 text-sm text-brand-navySoft">{f.a}</p></details>)}</div>
      </section>

      <section id="tallas" className="mb-10">
        <h2 className="text-xl font-extrabold text-brand-navy mb-4 flex items-center gap-2"><Ruler className="h-5 w-5 text-brand-pinkDark"/> Guía de tallas</h2>
        <div className="card-soft overflow-x-auto"><table className="w-full text-sm"><thead className="bg-brand-pink/20"><tr><th className="p-3 text-left">Talla</th><th className="p-3 text-left">Edad</th><th className="p-3 text-left">Peso</th><th className="p-3 text-left">Altura</th></tr></thead><tbody>{[["RN","Recién nacido","3-4 kg","50-55 cm"],["0-3M","0 a 3 meses","4-6 kg","55-62 cm"],["3-6M","3 a 6 meses","6-8 kg","62-68 cm"],["6-12M","6 a 12 meses","8-10 kg","68-76 cm"],["12-24M","1 a 2 años","10-12 kg","76-86 cm"]].map(r=><tr key={r[0]} className="border-t border-brand-pink/20"><td className="p-3 font-medium">{r[0]}</td><td className="p-3">{r[1]}</td><td className="p-3">{r[2]}</td><td className="p-3">{r[3]}</td></tr>)}</tbody></table></div>
        <p className="mt-2 text-xs text-brand-navySoft">Si estás entre dos tallas, recomendamos elegir la mayor para mayor comodidad.</p>
      </section>

      <section id="devoluciones" className="mb-10">
        <h2 className="text-xl font-extrabold text-brand-navy mb-4 flex items-center gap-2"><RotateCcw className="h-5 w-5 text-brand-pinkDark"/> Política de devoluciones</h2>
        <div className="card-soft p-5 text-sm text-brand-navySoft space-y-2"><p>Tienes <b className="text-brand-navy">7 días</b> desde la entrega para solicitar una devolución. El producto debe estar sin uso, con etiquetas y en su empaque original.</p><p>No aceptamos devoluciones de artículos de higiene personal abiertos ni productos personalizados. El reembolso se realiza al mismo método de pago en un plazo de 5 a 10 días hábiles.</p><p className="flex items-center gap-2"><Truck className="h-4 w-4"/> Para cambios por talla, el costo del nuevo envío corre por cuenta del cliente.</p></div>
      </section>

      <section id="formulario">
        <h2 className="text-xl font-extrabold text-brand-navy mb-4">Formulario de soporte / devoluciones</h2>
        {ok ? <div className="card-soft p-6 text-center"><p className="text-emerald-700 font-medium">¡Mensaje enviado! Te responderemos dentro de 24 horas.</p><Button className="mt-4" onClick={()=>setOk(false)}>Enviar otro mensaje</Button></div> : (
          <form action={async fd => { const r = await action(fd); if ((r as any)?.ok) setOk(true); }} className="card-soft p-6 grid gap-4 sm:grid-cols-2">
            <div><label className="text-xs font-medium">Nombre</label><input name="name" required className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
            <div><label className="text-xs font-medium">Correo</label><input name="email" type="email" required className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
            <div><label className="text-xs font-medium">Código de pedido (opcional)</label><input name="orderCode" placeholder="DS-2026-0001" className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
            <div><label className="text-xs font-medium">Tipo de consulta</label><select name="type" className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm"><option value="question">Pregunta</option><option value="return">Devolución</option><option value="complaint">Reclamo</option><option value="other">Otro</option></select></div>
            <div className="sm:col-span-2"><label className="text-xs font-medium">Asunto</label><input name="subject" required minLength={3} className="mt-1 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm" /></div>
            <div className="sm:col-span-2"><label className="text-xs font-medium">Mensaje</label><textarea name="message" required minLength={10} className="mt-1 w-full rounded-xl border border-input bg-white p-3 text-sm" rows={4} /></div>
            {state?.error && <p className="sm:col-span-2 text-sm text-red-600">{state.error}</p>}
            <div className="sm:col-span-2"><Submit /></div>
          </form>
        )}
        <a href={`https://wa.me/${wa}`} target="_blank" className="fixed bottom-6 right-6 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg hover:bg-emerald-600" aria-label="Abrir WhatsApp"><MessageCircle className="h-7 w-7" /></a>
      </section>
    </>
  );
}
