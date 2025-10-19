'use client';
import { useEffect, useState } from 'react';

type U = { plan: 'free' | 'light' | 'pro'; cap: number | null; count: number; remaining: number | null };

export default function UsageCapBanner() {
  const [u, setU] = useState<U | null>(null);
  useEffect(() => {
    fetch('/api/usage/today')
      .then((r) => r.json())
      .then(setU)
      .catch(() => setU(null));
  }, []);
  if (!u) return null;

  if (u.plan === 'pro') {
    return (
      <div className="dark:dark-card-glass rounded border p-3 text-sm bg-card not-prose" data-qa="usage-banner">
        <div className="stat-pill !text-foreground [&_*]:!text-foreground !opacity-100">
          <span>現在のプラン：</span>
          <strong className="stat-pill-strong">Pro</strong>
          <span>（無制限）</span>
        </div>
        <span className="ml-2">— 集中していきましょう！</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded border p-3 text-sm not-prose ${
        u.remaining === 0 ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300' : 'dark:dark-card-glass bg-card'
      }`}
      data-qa="usage-banner"
    >
      <div className="stat-pill !text-foreground [&_*]:!text-foreground !opacity-100">
        <span>今日の回答：</span>
        <strong className="stat-pill-strong">{u.count}</strong>
        <span>/</span>
        <strong className="stat-pill-strong">{u.cap ?? '-'}</strong>
        <span className="text-foreground">（{u.plan}）</span>
        {u.remaining !== 0 && (
          <>
            <span className="ml-2">残り</span>
            <strong className="stat-pill-strong">{u.remaining}</strong>
          </>
        )}
      </div>
      {u.remaining === 0 && (
        <div className="mt-2">
          上限に達しました。<a className="underline ml-1" href="/pricing">Pro にアップグレード</a>
        </div>
      )}
    </div>
  );
}
