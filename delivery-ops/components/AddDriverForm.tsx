"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "./LangProvider";

export default function AddDriverForm() {
  const router = useRouter();
  const tr = useT();
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/drivers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      setError((await res.json()).error ?? "Could not add driver");
      setBusy(false);
      return;
    }
    setForm({ full_name: "", phone: "", email: "", password: "" });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <div><label>{tr("fullName")}</label><input value={form.full_name} onChange={set("full_name")} /></div>
      <div><label>{tr("phone")}</label><input dir="ltr" value={form.phone} onChange={set("phone")} /></div>
      <div><label>{tr("signInEmail")}</label><input type="email" dir="ltr" value={form.email} onChange={set("email")} /></div>
      <div><label>{tr("tempPassword")}</label><input dir="ltr" value={form.password} onChange={set("password")} /></div>
      {error && <p className="text-sm text-stop">{error}</p>}
      <button className="btn-primary w-full" onClick={submit} disabled={busy}>
        {busy ? tr("adding") : tr("addDriver")}
      </button>
    </div>
  );
}
