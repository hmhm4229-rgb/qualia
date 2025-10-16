'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import BottomNav from './BottomNav';
import { installAutoFlush } from '@/lib/offlineQueue';

export default function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const [online, setOnline] = useState(true);
  const withBottom =
    !pathname.startsWith('/admin') &&
    !pathname.startsWith('/login') &&
    !pathname.startsWith('/api');

  useEffect(() => {
    installAutoFlush();
    const set = () => setOnline(navigator.onLine);
    set();
    window.addEventListener('online', set);
    window.addEventListener('offline', set);
    return () => {
      window.removeEventListener('online', set);
      window.removeEventListener('offline', set);
    };
  }, []);

  return (
    <>
      {!online && (
        <div className="fixed top-0 inset-x-0 z-[80] text-center text-xs bg-amber-100 text-amber-900 py-1">
          オフラインです。回答はキューに保存され、回線復帰後に自動送信されます。
        </div>
      )}
      {/* 本文アンカー（全ページ共通で設置） */}
      <div id="content" className="min-h-[24px]" style={{ paddingTop: online ? 0 : 24 }}></div>
      {/* コンテンツにボトムナビ分の余白を追加（safe-area対応） */}
      <div style={{ paddingBottom: withBottom ? 'calc(64px + env(safe-area-inset-bottom, 0px))' : 0 }}>
        {children}
      </div>
      {withBottom && <BottomNav/>}
    </>
  );
}
