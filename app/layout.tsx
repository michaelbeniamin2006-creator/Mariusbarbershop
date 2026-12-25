import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Figtree } from "next/font/google";
import { ServiceWorker } from "@/components/service-worker";
import "./globals.css";

const display = Big_Shoulders({ subsets: ["latin"], weight: ["800"], adjustFontFallback: false, variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Marius barbershop – stempelkort",
  description: "Digitalt stempelkort hos Marius barbershop. Fem klipp, så er det sjette gratis.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Marius", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#101314",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nb" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh bg-ink font-sans text-foam antialiased">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
