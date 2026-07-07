import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import InstallBanner from "@/components/InstallBanner";
import LangToggle from "@/components/LangToggle";

export const dynamic = "force-dynamic";

export default async function DriverHome() {
  const supabase = supabaseServer();
  const lang = getLang();
  const tr = (k: Parameters<typeof t>[1]) => t(lang, k);
  const { data: { user } } = await supabase.auth.getUser();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });

  const { data: route } = await supabase
    .from("routes")
    .select(`
      id,
      stops:route_stops (
        id, seq, status,
        order:orders ( recipient_name, address_text )
      )
    `)
    .eq("driver_id", user!.id)
    .eq("route_date", today)
    .order("seq", { referencedTable: "route_stops" })
    .maybeSingle();

  const stops: any[] = route?.stops ?? [];
  const nextStop = stops.find((s) => s.status === "pending");
  const doneCount = stops.filter((s) => s.status !== "pending").length;

  return (
    <main className="pb-24 pt-6">
      <InstallBanner />
      <div className="px-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-night">{tr("todaysRoute")}</h1>
          <LangToggle />
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {stops.length === 0
            ? tr("noStopsAssigned")
            : `${doneCount}/${stops.length} ${tr("stopsDoneSuffix")}`}
        </p>

        <ul className="mt-5 space-y-3">
          {stops.map((s) => (
            <li key={s.id}>
              <Link
                href={`/driver/stop/${s.id}`}
                className={`block rounded-2xl border p-4 ${
                  s.id === nextStop?.id
                    ? "border-saffron bg-saffron/10"
                    : s.status === "delivered"
                    ? "border-go/30 bg-go/5"
                    : s.status === "failed"
                    ? "border-stop/30 bg-stop/5"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-night font-bold text-white">
                    {s.status === "delivered" ? "✓" : s.status === "failed" ? "✗" : s.seq}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-night">
                      {s.order?.recipient_name || `${tr("stopWord")} ${s.seq}`}
                    </span>
                    <span className="block truncate text-sm text-slate-500">{s.order?.address_text}</span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
