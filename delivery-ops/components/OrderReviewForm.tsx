"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "./LangProvider";

interface OrderRow {
  id: string;
  recipient_name: string | null;
  recipient_phone: string | null;
  address_text: string | null;
  national_address_code: string | null;
  lat: number | null;
  lng: number | null;
}

/**
 * Every OCR extraction lands here before it can be routed.
 * Editing the address clears the coordinates so the server re-geocodes
 * on confirm — a driver is never routed on stale or unreviewed data.
 */
export default function OrderReviewForm({ order, onDelete }: { order: OrderRow; onDelete: () => void }) {
  const router = useRouter();
  const tr = useT();
  const [form, setForm] = useState({
    recipient_name: order.recipient_name ?? "",
    recipient_phone: order.recipient_phone ?? "",
    address_text: order.address_text ?? "",
  });
  const [addressEdited, setAddressEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setError(null);
    const supabase = supabaseBrowser();

    let lat = order.lat;
    let lng = order.lng;
    if (addressEdited || lat == null) {
      const res = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: form.address_text }),
      });
      const json = await res.json();
      if (!res.ok || json.lat == null) {
        setError(tr("geocodeError"));
        setBusy(false);
        return;
      }
      lat = json.lat;
      lng = json.lng;
    }

    const { error } = await supabase
      .from("orders")
      .update({ ...form, lat, lng, status: "confirmed" })
      .eq("id", order.id);
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    router.refresh();
  }

  return (
    <div className="rounded-xl border border-saffron/50 bg-white p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label>{tr("recipientName")}</label>
          <input
            value={form.recipient_name}
            onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
          />
        </div>
        <div>
          <label>{tr("phone")}</label>
          <input
            dir="ltr"
            value={form.recipient_phone}
            onChange={(e) => setForm({ ...form, recipient_phone: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <label>
            {tr("address")}{" "}
            {order.national_address_code && (
              <span className="text-slate-400">({tr("shortCodeDetected")} {order.national_address_code})</span>
            )}
          </label>
          <textarea
            rows={2}
            value={form.address_text}
            onChange={(e) => {
              setForm({ ...form, address_text: e.target.value });
              setAddressEdited(true);
            }}
          />
          {order.lat == null && !addressEdited && (
            <p className="mt-1 text-xs text-stop">{tr("addressNotLocated")}</p>
          )}
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-stop">{error}</p>}
      <div className="mt-4 flex gap-3">
        <button className="btn-primary" onClick={confirm} disabled={busy || !form.address_text}>
          {busy ? tr("confirming") : tr("confirmOrder")}
        </button>
        <button className="rounded-lg px-4 py-2.5 font-medium text-slate-500 hover:text-stop" onClick={onDelete}>
          {tr("discard")}
        </button>
      </div>
    </div>
  );
}
