import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import StopActions from "@/components/StopActions";

export const dynamic = "force-dynamic";

export default async function StopPage({ params }: { params: { id: string } }) {
  const supabase = supabaseServer();
  const lang = getLang();
  const tr = (k: Parameters<typeof t>[1]) => t(lang, k);
  const { data: stop } = await supabase
    .from("route_stops")
    .select(`
      id, seq, status, failure_reason, business_id,
      order:orders ( recipient_name, recipient_phone, address_text, lat, lng )
    `)
    .eq("id", params.id)
    .maybeSingle();
  if (!stop) notFound();
  const order: any = stop.order;

  const dest =
    order?.lat != null ? `${order.lat},${order.lng}` : encodeURIComponent(order?.address_text ?? "");
  const gmaps = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
  const waze = order?.lat != null
    ? `https://waze.com/ul?ll=${order.lat},${order.lng}&navigate=yes`
    : `https://waze.com/ul?q=${encodeURIComponent(order?.address_text ?? "")}&navigate=yes`;

  return (
    <main className="px-4 pb-24 pt-6">
      <a href="/driver" className="text-sm font-medium text-slate-500">← {tr("backToRoute")}</a>
      <h1 className="mt-3 text-2xl font-bold text-night">{tr("stopWord")} {stop.seq}</h1>
      <p className="mt-1 text-lg font-semibold">{order?.recipient_name}</p>
      <p className="text-slate-600">{order?.address_text}</p>
      {order?.recipient_phone && (
        <a className="mt-2 inline-block font-semibold text-night underline" href={`tel:${order.recipient_phone}`} dir="ltr">
          {order.recipient_phone}
        </a>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <a className="btn-primary tap" href={gmaps} target="_blank" rel="noreferrer">Google Maps</a>
        <a className="btn-primary tap" href={waze} target="_blank" rel="noreferrer">Waze</a>
      </div>

      <StopActions stopId={stop.id} businessId={stop.business_id} status={stop.status} />
    </main>
  );
}
