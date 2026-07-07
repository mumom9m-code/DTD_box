import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import LangToggle from "@/components/LangToggle";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles").select("role, full_name, business_id").eq("id", user.id).single();
  if (profile?.role !== "owner") redirect("/driver");

  const lang = getLang();
  const tr = (k: Parameters<typeof t>[1]) => t(lang, k);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4 text-sm font-medium">
          <span className="me-auto text-base font-bold text-night">Wassel Ops</span>
          <Link href="/dashboard">{tr("navToday")}</Link>
          <Link href="/dashboard/orders">{tr("navOrders")}</Link>
          <Link href="/dashboard/orders/new" className="btn-accent px-3 py-1.5">{tr("navUpload")}</Link>
          <Link href="/dashboard/drivers">{tr("navDrivers")}</Link>
          <LangToggle />
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
