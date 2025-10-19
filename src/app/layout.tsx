import type { Metadata } from "next";
import "./globals.css";
import InitialLoadAnimator from "@/components/InitialLoadAnimator";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "Qualia",
  description: "賁E��学習SaaS",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <InitialLoadAnimator />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

