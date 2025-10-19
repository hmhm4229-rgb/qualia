// src/components/shell/AppShell.tsx
"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TopNav from "@/components/shell/TopNav";
import BottomNav from "@/components/BottomNav";
import { installAutoFlush } from "@/lib/offlineQueue";

const AUTHLESS_PREFIX = ["/signin", "/onboarding"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthless = AUTHLESS_PREFIX.some((p) => pathname?.startsWith(p));
  const [online, setOnline] = useState(true);

  const withBottom =
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/signin") &&
    !pathname.startsWith("/onboarding") &&
    !pathname.startsWith("/api");

  useEffect(() => {
    // Next.js App Router には routeChange イベントが無いので
    // 重い処理を手動で囲う時だけ body.no-anim を使う想定（将来の拡張用フック）
    installAutoFlush();
    const set = () => setOnline(navigator.onLine);
    set();
    window.addEventListener("online", set);
    window.addEventListener("offline", set);
    return () => {
      document.body.classList.remove("no-anim");
      window.removeEventListener("online", set);
      window.removeEventListener("offline", set);
    };
  }, []);

  if (isAuthless) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#0b0f17] text-foreground">
      {!online && (
        <div className="fixed top-0 inset-x-0 z-[80] text-center text-xs bg-amber-100 text-amber-900 py-1">
          オフラインです。回答はキューに保存され、回線復帰後に自動送信されます。
        </div>
      )}
      <div id="content" className="min-h-[24px]" style={{ paddingTop: online ? 0 : 24 }}></div>
      <TopNav />
      <main
        className="mx-auto w-full max-w-7xl px-4 py-6"
        style={{ paddingBottom: withBottom ? 'calc(64px + env(safe-area-inset-bottom, 0px))' : 0 }}
      >
        {children}
      </main>
      <footer className="mt-12 border-t border-white/5 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Qualia
      </footer>
      {withBottom && <BottomNav />}
    </div>
  );
}
