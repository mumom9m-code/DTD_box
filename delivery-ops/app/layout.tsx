import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getLang } from "@/lib/lang";
import { LangProvider } from "@/components/LangProvider";

export const metadata: Metadata = {
  title: "Wassel Ops — delivery routing for small courier teams",
  description:
    "Photograph a waybill, get an optimized route, capture proof of delivery. Built for small Saudi delivery businesses.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/favicon-64.png",
    apple: "/icons/apple-touch-icon.png",
  },
  // iOS ignores manifest.json for "Add to Home Screen" polish — these
  // meta tags are what make the installed driver PWA look like a real
  // app (own icon, no Safari chrome, dark status bar) on iPhone.
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "Wassel",
    "format-detection": "telephone=no", // stop iOS from auto-linking order/phone digits it misreads as numbers
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1E3B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // draw edge-to-edge on notched phones; safe-area padding handles the rest
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body>
        <LangProvider initialLang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
