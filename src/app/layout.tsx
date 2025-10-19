import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { ThemeProvider } from "@/components/theme-provider";
import Providers from "./providers";
import AppShell from "@/components/shell/AppShell";
import MonitorMount from "@/components/MonitorMount";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import SkipLink from "@/components/SkipLink";
import { ToastHost } from "@/components/Toast";

const noto = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Qualia",
  description: "最短で合格へ。弱点特化のシンプル学習",
  formatDetection: {
    telephone: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Qualia'
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0e' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={`${noto.variable} font-sans min-h-screen bg-background text-foreground antialiased`}>
        <SkipLink />
        <ThemeProvider>
          <ServiceWorkerRegister />
          <Providers>
            <MonitorMount />
            <AppShell>
              {children}
            </AppShell>
            <ToastHost />
          </Providers>
        </ThemeProvider>
        <Script src="/eventlog.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}

