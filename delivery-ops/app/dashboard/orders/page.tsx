import { supabaseServer } from "@/lib/supabase/server";
import OrdersBoard from "@/components/OrdersBoard";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const supabase = supabaseServer();
  const [{ data: orders }, { data: drivers }] = await Promise.all([
    supabase
      .from("orders")
      .select("id, recipient_name, recipient_phone, address_text, national_address_code, lat, lng, status, created_at")
      .in("status", ["pending_review", "confirmed"])
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name").eq("role", "driver"),
  ]);

  return <OrdersBoard orders={orders ?? []} drivers={drivers ?? []} />;
}
