import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Script from "next/script";
import SessionProvider from "@/components/SessionProvider";
import MonitorMount from "@/components/MonitorMount";
import { cookies } from 'next/headers';
import { getLocaleFromCookie, t } from '@/lib/i18n';
import { ThemeProvider } from '@/lib/theme';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';
import SkipLink from '@/components/SkipLink';
import AppChrome from '@/components/AppChrome';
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
  themeColor: '#2563EB',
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
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const locale = getLocaleFromCookie(cookieStore.toString());

  return (
    <html lang={locale}>
      <script
        dangerouslySetInnerHTML={{
          __html: `
(function(){
  try{
    var ls = localStorage.getItem('theme') || 'system';
    var m = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var dark = (ls==='dark') || (ls==='system' && m);
    var el = document.documentElement;
    if (dark) el.classList.add('dark'); else el.classList.remove('dark');
  }catch(e){}
})();`
        }}
      />
      <body className={`${noto.variable} font-sans min-h-screen bg-app text-gray-900 dark:text-gray-100 antialiased`}>
        <SkipLink />
        <ThemeProvider>
          <ServiceWorkerRegister />
          <SessionProvider>
            <Nav />
            <MonitorMount />
            <AppChrome>
              <main id="main">{children}</main>
            </AppChrome>
            <ToastHost />
          </SessionProvider>
        </ThemeProvider>
        <Script src="/eventlog.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
