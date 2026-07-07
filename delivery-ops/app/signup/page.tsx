"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/components/LangProvider";
import LangToggle from "@/components/LangToggle";

export default function SignupPage() {
  const router = useRouter();
  const tr = useT();
  const [form, setForm] = useState({ business_name: "", full_name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function signUp() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      setError((await res.json()).error ?? "Sign up failed");
      setBusy(false);
      return;
    }
    // Sign straight in — no manual approval step
    const supabase = supabaseBrowser();
    await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
    router.push("/dashboard");
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <div className="mb-8 flex justify-end"><LangToggle /></div>
      <h1 className="text-2xl font-bold text-night">{tr("signupTitle")}</h1>
      <div className="mt-6 space-y-4">
        <div><label>{tr("businessName")}</label><input value={form.business_name} onChange={set("business_name")} /></div>
        <div><label>{tr("yourName")}</label><input value={form.full_name} onChange={set("full_name")} /></div>
        <div><label>{tr("email")}</label><input type="email" value={form.email} onChange={set("email")} autoComplete="email" dir="ltr" /></div>
        <div><label>{tr("password")}</label><input type="password" value={form.password} onChange={set("password")} autoComplete="new-password" dir="ltr" /></div>
        {error && <p className="text-sm text-stop">{error}</p>}
        <button className="btn-accent tap w-full" onClick={signUp} disabled={busy}>
          {busy ? tr("creating") : tr("homeStartFree")}
        </button>
      </div>
    </main>
  );
}
