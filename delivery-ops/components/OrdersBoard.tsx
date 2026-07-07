"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "./LangProvider";
import OrderReviewForm from "./OrderReviewForm";

interface OrderRow {
  id: string;
  recipient_name: string | null;
  recipient_phone: string | null;
  address_text: string | null;
  national_address_code: string | null;
  lat: number | null;
  lng: number | null;
  status: string;
}

export default function OrdersBoard({
  orders, drivers,
}: {
  orders: OrderRow[];
  drivers: { id: string; full_name: string }[];
}) {
  const router = useRouter();
  const tr = useT();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [driverId, setDriverId] = useState(drivers[0]?.id ?? "");
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pending = orders.filter((o) => o.status === "pending_review");
  const confirmed = orders.filter((o) => o.status === "confirmed");

  function toggle(id: string) {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  }

  async function buildRoute() {
    setBuilding(true);
    setError(null);
    const res = await fetch("/api/routes/optimize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ driver_id: driverId, order_ids: [...selected] }),
    });
    if (!res.ok) {
      setError((await res.json()).error ?? "Could not build route");
      setBuilding(false);
      return;
    }
    router.push("/dashboard");
  }

  async function deleteOrder(id: string) {
    await supabaseBrowser().from("orders").delete().eq("id", id);
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-bold text-night">{tr("needsReview")}</h1>
        <p className="mt-1 text-sm text-slate-500">{tr("needsReviewBody")}</p>
        <div className="mt-4 space-y-4">
          {pending.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-slate-500">
              {tr("nothingPending")}
            </p>
          )}
          {pending.map((o) => (
            <OrderReviewForm key={o.id} order={o} onDelete={() => deleteOrder(o.id)} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-night">{tr("confirmedReady")}</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {confirmed.length === 0 && <p className="p-6 text-slate-500">{tr("noConfirmed")}</p>}
          {confirmed.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-5 py-3 last:border-0 hover:bg-sand/60">
              <input
                type="checkbox"
                className="!h-4 !w-4 shrink-0"
                checked={selected.has(o.id)}
                onChange={() => toggle(o.id)}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{o.recipient_name || "—"}</span>
                <span className="block truncate text-sm text-slate-500">{o.address_text}</span>
              </span>
              {o.lat == null && <span className="text-xs font-semibold text-stop">{tr("noLocation")}</span>}
            </label>
          ))}
        </div>
        {confirmed.length > 0 && (
          <div className="mt-4 flex items-end gap-3">
            <div className="w-64">
              <label>{tr("assignToDriver")}</label>
              <select value={driverId} onChange={(e) => setDriverId(e.target.value)}>
                {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
              </select>
            </div>
            <button
              className="btn-primary tap"
              disabled={building || selected.size === 0 || !driverId}
              onClick={buildRoute}
            >
              {building ? tr("buildingRoute") : `${tr("buildRoute")} (${selected.size} ${tr("stopsWord")})`}
            </button>
          </div>
        )}
        {error && <p className="mt-2 text-sm text-stop">{error}</p>}
      </section>
    </div>
  );
}
