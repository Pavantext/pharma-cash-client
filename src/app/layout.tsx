import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/anek-latin";
import "@fontsource-variable/anek-kannada";
import "@fontsource-variable/anek-telugu";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";

import { SerwistProvider } from "@serwist/turbopack/react";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { en } from "@/lib/i18n/messages/en";
import { LocaleProvider } from "@/providers/locale-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ToastProvider } from "@/providers/toast-provider";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: { default: "PharmaCash", template: "%s · PharmaCash" },
  description: en.app.tagline,
  applicationName: "PharmaCash",
  appleWebApp: {
    capable: true,
    title: "PharmaCash",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0e4b3b",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="light" data-theme="light">
      <body className="min-h-dvh antialiased">
        <SerwistProvider
          swUrl="/pwa/sw.js"
          options={{ scope: "/" }}
          reloadOnOnline={false}
          disable={process.env.NODE_ENV === "development"}
        >
          <LocaleProvider>
            <QueryProvider>
              <ToastProvider />
              {children}
            </QueryProvider>
          </LocaleProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
