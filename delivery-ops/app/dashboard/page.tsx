import { supabaseServer } from "@/lib/supabase/server";
import { getLang } from "@/lib/lang";
import { t, type DictKey } from "@/lib/i18n";
import PodLink from "@/components/PodLink";

export const dynamic = "force-dynamic";

const REASON_KEY: Record<string, DictKey> = {
  customer_not_available: "reason_customer_not_available",
  wrong_number: "reason_wrong_number",
  refused_delivery: "reason_refused_delivery",
  incorrect_address: "reason_incorrect_address",
  no_response: "reason_no_response",
};

export default async function TodayPage() {
  const supabase = supabaseServer();
  const lang = getLang();
  const tr = (k: DictKey) => t(lang, k);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });

  const { data: routes } = await supabase
    .from("routes")
    .select(`
      id, route_date,
      driver:profiles!routes_driver_id_fkey ( full_name, phone ),
      stops:route_stops (
        id, seq, status, failure_reason, pod_photo_path, delivered_at, delivered_lat, delivered_lng,
        order:orders ( recipient_name, recipient_phone, address_text )
      )
    `)
    .eq("route_date", today)
    .order("seq", { referencedTable: "route_stops" });

  if (!routes?.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h1 className="text-lg font-semibold text-night">{tr("noRoutesTitle")}</h1>
        <p className="mt-2 text-slate-500">{tr("noRoutesBody")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-night">{tr("todaysRoutes")}</h1>
      {routes.map((r: any) => {
        const done = r.stops.filter((s: any) => s.status !== "pending").length;
        return (
          <section key={r.id} className="rounded-xl border border-slate-200 bg-white">
            <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <h2 className="font-semibold text-night">{r.driver?.full_name ?? "Driver"}</h2>
              <span className="text-sm text-slate-500">{done}/{r.stops.length} {tr("stopsDoneSuffix")}</span>
            </header>
            <ul className="divide-y divide-slate-100">
              {r.stops.map((s: any) => (
                <li key={s.id} className="flex items-start gap-4 px-5 py-3">
                  <span className="mt-0.5 w-6 shrink-0 text-end font-mono text-sm text-slate-400">{s.seq}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{s.order?.recipient_name || "—"}</p>
                    <p className="truncate text-sm text-slate-500">{s.order?.address_text}</p>
                    {s.status === "failed" && s.failure_reason && (
                      <p className="text-sm text-stop">
                        {tr(REASON_KEY[s.failure_reason] ?? "reason_no_response")}
                      </p>
                    )}
                    {s.status === "delivered" && (
                      <p className="text-sm text-slate-500">
                        {s.delivered_at && new Date(s.delivered_at).toLocaleTimeString(lang === "ar" ? "ar-SA" : "en-GB", { timeZone: "Asia/Riyadh", hour: "2-digit", minute: "2-digit" })}
                        {s.delivered_lat != null && (
                          <> · <a className="underline" target="_blank" href={`https://maps.google.com/?q=${s.delivered_lat},${s.delivered_lng}`}>{tr("location")}</a></>
                        )}
                        {s.pod_photo_path && <> · <PodLink path={s.pod_photo_path} /></>}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={s.status} tr={tr} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function StatusBadge({ status, tr }: { status: string; tr: (k: DictKey) => string }) {
  const styles: Record<string, string> = {
    pending: "bg-slate-100 text-slate-600",
    delivered: "bg-go/10 text-go",
    failed: "bg-stop/10 text-stop",
  };
  const labels: Record<string, DictKey> = {
    pending: "statusPending",
    delivered: "statusDelivered",
    failed: "statusFailed",
  };
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
      {tr(labels[status])}
    </span>
  );
}
