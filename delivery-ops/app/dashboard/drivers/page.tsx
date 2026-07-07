import { supabaseServer } from "@/lib/supabase/server";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import AddDriverForm from "@/components/AddDriverForm";

export const dynamic = "force-dynamic";

export default async function DriversPage() {
  const supabase = supabaseServer();
  const lang = getLang();
  const tr = (k: Parameters<typeof t>[1]) => t(lang, k);
  const { data: drivers } = await supabase
    .from("profiles")
    .select("id, full_name, phone")
    .eq("role", "driver")
    .order("full_name");

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <section>
        <h1 className="text-2xl font-bold text-night">{tr("driversTitle")}</h1>
        <ul className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {(drivers ?? []).map((d) => (
            <li key={d.id} className="px-5 py-3">
              <p className="font-medium">{d.full_name}</p>
              <p className="text-sm text-slate-500" dir="ltr">{d.phone}</p>
            </li>
          ))}
          {!drivers?.length && <li className="p-6 text-slate-500">{tr("noDriversYet")}</li>}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-bold text-night">{tr("addDriverTitle")}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {tr("addDriverBody")} <code className="rounded bg-white px-1" dir="ltr">yourdomain.com/driver</code>
        </p>
        <AddDriverForm />
      </section>
    </div>
  );
}
