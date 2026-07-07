"use client";
import { useLang, useT } from "./LangProvider";

export default function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  const tr = useT();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      className={`shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:border-night hover:text-night ${className}`}
    >
      {tr("langToggle")}
    </button>
  );
}
