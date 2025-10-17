// src/components/shell/AppShell.tsx
"use client";

import React from "react";
import { usePathname } from "next/navigation";
import TopNav from "@/components/shell/TopNav";

const AUTHLESS_PREFIX = ["/signin", "/onboarding"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthless = AUTHLESS_PREFIX.some((p) => pathname?.startsWith(p));

  if (isAuthless) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#0b0f17] text-zinc-50">
      <TopNav />
      <main className="mx-auto w-full max-w-7xl px-4 py-6">{children}</main>
      <footer className="mt-12 border-t border-white/5 py-8 text-center text-xs text-zinc-400">
        © {new Date().getFullYear()} Qualia
      </footer>
    </div>
  );
}
