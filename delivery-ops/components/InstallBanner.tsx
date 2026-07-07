"use client";
import { useEffect, useState } from "react";
import { useT } from "./LangProvider";

/**
 * Android/Chrome fires `beforeinstallprompt` when the PWA is installable;
 * we capture it and show our own "Install app" button instead of relying
 * on the browser's own mini-infobar (easy to miss, easy to dismiss by
 * accident). iOS Safari never fires this event — installing there is
 * still the manual Share → Add to Home Screen flow, so we show a short
 * one-line hint instead.
 */
export default function InstallBanner() {
  const tr = useT();
  const [prompt, setPrompt] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent;
    setIsIos(/iphone|ipad|ipod/i.test(ua));
    setIsStandalone(window.matchMedia("(display-mode: standalone)").matches);

    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (isStandalone || dismissed) return null;
  if (!prompt && !isIos) return null; // nothing installable to offer yet

  return (
    <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl bg-night px-4 py-3 text-sm text-white">
      <span className="flex-1">{isIos ? tr("installIos") : tr("installAndroid")}</span>
      {prompt && (
        <button
          className="shrink-0 rounded-lg bg-saffron px-3 py-1.5 font-semibold text-night"
          onClick={async () => {
            prompt.prompt();
            await prompt.userChoice;
            setPrompt(null);
          }}
        >
          {tr("install")}
        </button>
      )}
      <button
        className="shrink-0 text-white/60"
        aria-label="Dismiss"
        onClick={() => setDismissed(true)}
      >
        ✕
      </button>
    </div>
  );
}
