// src/app/providers.tsx
"use client";

import { SWRConfig } from "swr";
import { SessionProvider } from "next-auth/react";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SWRConfig
        value={{
          fetcher: (url: string) => fetch(url).then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          }),
          // ← ここがポイント：勝手に再フェッチしない
          revalidateOnFocus: false,
          revalidateOnReconnect: false,
          refreshWhenHidden: false,
          refreshWhenOffline: false,
          refreshInterval: 0,
          dedupingInterval: 60_000,
          shouldRetryOnError: false,
        }}
      >
        {children}
      </SWRConfig>
    </SessionProvider>
  );
}
