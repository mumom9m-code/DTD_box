"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, t, type Lang, type DictKey } from "@/lib/i18n";

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "ar",
  setLang: () => {},
});

/**
 * Wraps the whole app (see app/layout.tsx). `initialLang` comes from the
 * cookie read server-side, so the first client render matches the server
 * HTML exactly — no hydration mismatch, no language flash.
 */
export function LangProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const router = useRouter();

  const setLang = useCallback(
    (l: Lang) => {
      document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000`;
      setLangState(l);
      router.refresh(); // re-renders Server Components (incl. <html dir> in the root layout) with the new language
    },
    [router]
  );

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** Convenience hook: `const tr = useT(); tr("signIn")`. */
export function useT() {
  const { lang } = useLang();
  return useCallback((key: DictKey) => t(lang, key), [lang]);
}
