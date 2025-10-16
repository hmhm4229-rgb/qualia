'use client';
import { Menu } from 'lucide-react';
import Link from 'next/link';
import { ReactNode } from 'react';

export default function AppShell({
  children,
  title
}: {
  children: ReactNode;
  title?: string;
}) {
  return (
    <div className="min-h-dvh flex flex-col">
      {/* Header - しっかり黒寄りの上部ナビ */}
      <header className="sticky top-0 z-50 bg-slate-900/95 supports-[backdrop-filter]:bg-slate-900/80 backdrop-blur text-slate-50 border-b border-slate-700">
        <div className="container flex h-14 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="size-6 rounded-lg bg-[rgb(var(--primary))]/20" />
            <span className="font-semibold tracking-wide">Qualia</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2">
            <Link href="/dashboard" className="rounded-xl px-3 py-2 text-slate-50 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">ホーム</Link>
            <Link href="/coverage" className="rounded-xl px-3 py-2 text-slate-50 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">カバレッジ</Link>
            <Link href="/history" className="rounded-xl px-3 py-2 text-slate-50 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">履歴</Link>
          </div>

          <button className="sm:hidden btn btn-ghost size-9 p-0 focus-ring" aria-label="メニュー">
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {/* Page heading */}
      {title && (
        <div className="container py-6 px-4">
          <h1 className="text-xl sm:text-2xl font-semibold">{title}</h1>
        </div>
      )}

      {/* Main */}
      <main className="container pb-24 sm:pb-10 px-4">{children}</main>

      {/* Bottom Nav (mobile) - BottomNav.tsx を使う */}
    </div>
  );
}
