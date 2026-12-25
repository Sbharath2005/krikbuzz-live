import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/source-code-pro/500.css";
import "@fontsource/source-code-pro/600.css";
import "./globals.css";
import { Suspense } from "react";
import { AppHeader, AppHeaderFallback } from "@/components/shell/app-header";
import { SiteFooter } from "@/components/shell/site-footer";

export const metadata: Metadata = {
  title: { default: "Krikbuzz Live", template: "%s · Krikbuzz Live" },
  description: "Real-time cricket match centre with ball-by-ball commentary, predictions, fan chat and AI match Q&A.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080d18",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to content
        </a>
        <Suspense fallback={<AppHeaderFallback />}>
          <AppHeader />
        </Suspense>
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
