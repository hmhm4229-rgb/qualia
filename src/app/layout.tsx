import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Providers from "./providers";
import AppShell from "@/components/shell/AppShell";
import MonitorMount from "@/components/MonitorMount";
import { cookies } from 'next/headers';
import { getLocaleFromCookie, t } from '@/lib/i18n';
import { ThemeProvider } from '@/lib/theme';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';
import SkipLink from '@/components/SkipLink';
import { ToastHost } from '@/components/Toast';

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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const locale = getLocaleFromCookie(cookieStore.toString());

  return (
    <html lang={locale}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var e=localStorage.getItem('qualia:theme')||'system',t=e==='dark'||(e==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',t)}catch(e){}})();`,
          }}
        />
      </head>
      <body className={`${noto.variable} font-sans min-h-screen bg-app text-gray-900 dark:text-gray-100 antialiased`}>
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
