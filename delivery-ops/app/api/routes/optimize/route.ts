import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { optimizeRoute, type Point } from "@/lib/optimize";

/**
 * POST { driver_id, order_ids, start? }
 * Groups the given confirmed orders into today's route for one driver,
 * ordered by nearest-neighbor + 2-opt. `start` defaults to the centroid
 * of the stops (good enough for MVP; replace with depot location later).
 */
export async function POST(req: NextRequest) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles").select("business_id, role").eq("id", user.id).single();
  if (profile?.role !== "owner") {
    return NextResponse.json({ error: "Owners only" }, { status: 403 });
  }

  const { driver_id, order_ids, start } = await req.json();
  if (!driver_id || !Array.isArray(order_ids) || order_ids.length === 0) {
    return NextResponse.json({ error: "driver_id and order_ids are required" }, { status: 400 });
  }

  // Only confirmed, geocoded orders can be routed
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, lat, lng, status")
    .in("id", order_ids)
    .eq("status", "confirmed");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const routable = (orders ?? []).filter((o) => o.lat != null && o.lng != null);
  if (routable.length === 0) {
    return NextResponse.json(
      { error: "None of the selected orders are confirmed and geocoded" },
      { status: 400 }
    );
  }

  const points: Point[] = routable.map((o) => ({ id: o.id, lat: o.lat!, lng: o.lng! }));
  const startPoint: Point = start ?? {
    id: "start",
    lat: points.reduce((s, p) => s + p.lat, 0) / points.length,
    lng: points.reduce((s, p) => s + p.lng, 0) / points.length,
  };
  const ordered = optimizeRoute(startPoint, points);

  // Upsert today's route for this driver, then replace its stops
  const { data: route, error: rErr } = await supabase
    .from("routes")
    .upsert(
      { business_id: profile.business_id, driver_id },
      { onConflict: "driver_id,route_date" }
    )
    .select()
    .single();
  if (rErr) return NextResponse.json({ error: rErr.message }, { status: 500 });

  // Rebuilding a route replaces its undelivered stops — remove pending
  // stops that are no longer in the selection so seq numbers stay clean.
  await supabase
    .from("route_stops")
    .delete()
    .eq("route_id", route.id)
    .eq("status", "pending")
    .not("order_id", "in", `(${ordered.join(",")})`);

  const stops = ordered.map((orderId, i) => ({
    route_id: route.id,
    order_id: orderId,
    business_id: profile.business_id,
    seq: i + 1,
  }));
  const { error: sErr } = await supabase
    .from("route_stops")
    .upsert(stops, { onConflict: "route_id,order_id" });
  if (sErr) return NextResponse.json({ error: sErr.message }, { status: 500 });

  await supabase.from("orders").update({ status: "assigned" }).in("id", ordered);

  return NextResponse.json({ route_id: route.id, stop_order: ordered });
}
