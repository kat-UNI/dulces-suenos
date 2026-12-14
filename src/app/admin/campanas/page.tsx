import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { desc } from "drizzle-orm";
import { CampaignForm } from "@/components/admin/forms";
import { sendCampaignAction } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminCampanasPage() {
  const list = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
  return (
    <div className="space-y-6">
      <div className="card-soft p-5"><h2 className="font-semibold text-brand-navy mb-4">Nueva campaña segmentada</h2><CampaignForm /><p className="mt-3 text-xs text-brand-navySoft">Modo simulado: al enviar se calcula el segmento por edad del bebé y la campaña queda registrada como enviada, sin correo externo.</p></div>
      <div className="card-soft p-5">
        <h2 className="font-semibold text-brand-navy mb-4">Campañas ({list.length})</h2>
        {list.length===0?<p className="text-sm text-brand-navySoft">No hay campañas aún.</p>:<div className="space-y-2">{list.map(c=><div key={c.id} className="flex items-start justify-between gap-3 rounded-xl border border-brand-pink/20 p-3"><div><p className="font-medium text-brand-navy">{c.name}</p><p className="text-xs text-brand-navySoft">{c.subject} · Segmento: <b>{c.segment}</b></p><p className="text-xs mt-1 line-clamp-2 max-w-xl">{c.body}</p></div><div className="flex items-center gap-2"><Badge tone={c.status==="sent"?"green":"amber"}>{c.status}</Badge>{c.status==="draft" && <form action={sendCampaignAction}><input type="hidden" name="id" value={c.id}/><Button size="sm" type="submit">Marcar enviada</Button></form>}</div></div>)}</div>}
      </div>
    </div>
  );
}
