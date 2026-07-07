import Link from "next/link";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import LangToggle from "@/components/LangToggle";

export default function Home() {
  const lang = getLang();
  const tr = (k: Parameters<typeof t>[1]) => t(lang, k);

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <div className="mb-8 flex justify-end">
        <LangToggle />
      </div>
      <p className="text-sm font-semibold uppercase tracking-widest text-saffron">
        {tr("homeEyebrow")}
      </p>
      <h1 className="mt-3 text-4xl font-bold leading-tight text-night sm:text-5xl">
        {tr("homeTitle1")}
        <br />
        {tr("homeTitle2")}
      </h1>
      <p className="mt-5 max-w-xl text-lg text-slate-600">{tr("homeBody")}</p>
      <div className="mt-8 flex gap-3">
        <Link href="/signup" className="btn-accent tap px-6">{tr("homeStartFree")}</Link>
        <Link href="/login" className="btn-primary tap px-6">{tr("signIn")}</Link>
      </div>
      <ol className="mt-16 space-y-6 border-t border-slate-200 pt-10">
        <li><strong className="text-night">{tr("homeStep1Title")}.</strong> {tr("homeStep1Body")}</li>
        <li><strong className="text-night">{tr("homeStep2Title")}.</strong> {tr("homeStep2Body")}</li>
        <li><strong className="text-night">{tr("homeStep3Title")}.</strong> {tr("homeStep3Body")}</li>
      </ol>
    </main>
  );
}
