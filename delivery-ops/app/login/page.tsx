"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/components/LangProvider";
import LangToggle from "@/components/LangToggle";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const tr = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    setError(null);
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    // Route by role: drivers land in the PWA, owners in the dashboard
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from("profiles").select("role").eq("id", user!.id).single();
    const next = params.get("next");
    router.push(next ?? (profile?.role === "driver" ? "/driver" : "/dashboard"));
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <div className="mb-8 flex justify-end"><LangToggle /></div>
      <h1 className="text-2xl font-bold text-night">{tr("loginTitle")}</h1>
      <div className="mt-6 space-y-4">
        <div>
          <label>{tr("email")}</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" dir="ltr" />
        </div>
        <div>
          <label>{tr("password")}</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" dir="ltr" />
        </div>
        {error && <p className="text-sm text-stop">{error}</p>}
        <button className="btn-primary tap w-full" onClick={signIn} disabled={busy}>
          {busy ? tr("signingIn") : tr("signIn")}
        </button>
        <p className="text-sm text-slate-500">
          {tr("newBusiness")} <a className="font-semibold text-night underline" href="/signup">{tr("createAccount")}</a>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
