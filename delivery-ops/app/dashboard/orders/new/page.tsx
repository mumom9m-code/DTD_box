"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/components/LangProvider";

export default function NewOrderPage() {
  const router = useRouter();
  const tr = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/ocr", { method: "POST", body: fd });
    if (!res.ok) {
      setError((await res.json()).error ?? "Upload failed");
      setBusy(false);
      return;
    }
    router.push("/dashboard/orders"); // review form is the next step, always
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold text-night">{tr("uploadTitle")}</h1>
      <p className="mt-1 text-sm text-slate-500">{tr("uploadBody")}</p>
      <label className="mt-6 flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center hover:border-saffron">
        <span className="text-4xl">📄</span>
        <span className="mt-2 font-semibold text-night">
          {busy ? tr("uploadReading") : tr("uploadTap")}
        </span>
        <span className="mt-1 text-sm text-slate-400">{tr("uploadHint")}</span>
        <input
          type="file"
          accept="image/*,application/pdf"
          capture="environment"
          className="hidden"
          disabled={busy}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
      </label>
      {error && <p className="mt-3 text-sm text-stop">{error}</p>}
    </div>
  );
}
