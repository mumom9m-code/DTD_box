import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import SwRegister from "@/components/SwRegister";

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/driver");

  return (
    <div className="safe-top safe-bottom mx-auto min-h-screen max-w-md bg-white">
      <SwRegister />
      {children}
    </div>
  );
}
