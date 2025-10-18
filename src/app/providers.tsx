// src/app/providers.tsx
"use client";

import { SessionProvider } from "next-auth/react";
import { SWRConfig } from "swr";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider
      refetchOnWindowFocus={false}
      refetchInterval={0}
      refetchWhenOffline={false}
    >
      <SWRConfig
        value={{
          fetcher: (url: string) =>
            fetch(url).then((r) => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            }),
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
