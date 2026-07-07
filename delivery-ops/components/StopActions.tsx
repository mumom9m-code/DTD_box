"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "./LangProvider";
import type { DictKey } from "@/lib/i18n";

type FailureReason =
  | "customer_not_available"
  | "wrong_number"
  | "refused_delivery"
  | "incorrect_address"
  | "no_response";

const REASON_KEYS: Record<FailureReason, DictKey> = {
  customer_not_available: "reason_customer_not_available",
  wrong_number: "reason_wrong_number",
  refused_delivery: "reason_refused_delivery",
  incorrect_address: "reason_incorrect_address",
  no_response: "reason_no_response",
};

const STATUS_KEYS: Record<string, DictKey> = {
  delivered: "statusDelivered",
  failed: "statusFailed",
};

/** Best-effort GPS fix — a delivery is never blocked on location permission. */
function getPosition(): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve(p),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });
}

export default function StopActions({
  stopId, businessId, status,
}: {
  stopId: string;
  businessId: string;
  status: string;
}) {
  const router = useRouter();
  const tr = useT();
  const [mode, setMode] = useState<"idle" | "failing">("idle");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function deliver(file: File) {
    setBusy(true);
    setError(null);
    const supabase = supabaseBrowser();

    // 1. Upload the proof photo to the private POD bucket
    const path = `${businessId}/${stopId}-${Date.now()}.jpg`;
    const { error: upErr } = await supabase.storage
      .from("proof-of-delivery")
      .upload(path, file, { contentType: file.type || "image/jpeg" });
    if (upErr) {
      setError("Photo upload failed — check your connection and try again.");
      setBusy(false);
      return;
    }

    // 2. Timestamp + GPS captured automatically
    const pos = await getPosition();
    const { error: uErr } = await supabase
      .from("route_stops")
      .update({
        status: "delivered",
        pod_photo_path: path,
        delivered_at: new Date().toISOString(),
        delivered_lat: pos?.coords.latitude ?? null,
        delivered_lng: pos?.coords.longitude ?? null,
        failure_reason: null,
      })
      .eq("id", stopId);
    if (uErr) {
      setError(uErr.message);
      setBusy(false);
      return;
    }
    router.push("/driver");
  }

  async function fail(reason: FailureReason) {
    setBusy(true);
    setError(null);
    const pos = await getPosition();
    const { error: uErr } = await supabaseBrowser()
      .from("route_stops")
      .update({
        status: "failed",
        failure_reason: reason,
        delivered_at: new Date().toISOString(),
        delivered_lat: pos?.coords.latitude ?? null,
        delivered_lng: pos?.coords.longitude ?? null,
      })
      .eq("id", stopId);
    if (uErr) {
      setError(uErr.message);
      setBusy(false);
      return;
    }
    router.push("/driver");
  }

  if (status !== "pending") {
    return (
      <p className="mt-8 rounded-xl bg-slate-100 p-4 text-center font-medium text-slate-600">
        {tr("alreadyMarked")} <strong>{tr(STATUS_KEYS[status] ?? "statusPending")}</strong>.
      </p>
    );
  }

  return (
    <div className="mt-8 space-y-3">
      {mode === "idle" && (
        <>
          <label className={`btn-accent tap w-full cursor-pointer ${busy ? "opacity-50" : ""}`}>
            {busy ? tr("saving") : `📷 ${tr("deliveredPhoto")}`}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              disabled={busy}
              onChange={(e) => e.target.files?.[0] && deliver(e.target.files[0])}
            />
          </label>
          <button
            className="tap w-full rounded-xl border-2 border-stop font-semibold text-stop"
            onClick={() => setMode("failing")}
            disabled={busy}
          >
            {tr("couldntDeliver")}
          </button>
        </>
      )}

      {mode === "failing" && (
        <>
          <p className="font-semibold text-night">{tr("whyFailed")}</p>
          {(Object.keys(REASON_KEYS) as FailureReason[]).map((r) => (
            <button
              key={r}
              className="tap w-full rounded-xl border border-slate-300 bg-white text-start px-4"
              onClick={() => fail(r)}
              disabled={busy}
            >
              {tr(REASON_KEYS[r])}
            </button>
          ))}
          <button className="w-full py-2 text-slate-500" onClick={() => setMode("idle")} disabled={busy}>
            {tr("back")}
          </button>
        </>
      )}
      {error && <p className="text-sm text-stop">{error}</p>}
    </div>
  );
}
