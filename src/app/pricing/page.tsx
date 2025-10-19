'use client';

import { useEffect, useState } from 'react';
import type { PlanCode } from '@/lib/plans';
import { PLANS } from '@/lib/plans';

type SubscriptionState = {
  plan: string;
  status: string;
  currentPeriodEnd?: string | null;
};

const ORDERED_PLANS: PlanCode[] = ['free', 'light', 'pro'];

export default function PricingPage() {
  const [me, setMe] = useState<SubscriptionState | null>(null);
  const [busy, setBusy] = useState<string>('');

  useEffect(() => {
    fetch('/api/subscriptions/me')
      .then((res) => res.json())
      .then((json) => setMe(json))
      .catch(() => setMe(null));
  }, []);

  const handleCheckout = async (planCode: PlanCode) => {
    setBusy(planCode);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planCode }),
      });
      const json = await res.json().catch(() => null);
      if (!json?.url) {
        alert('開始できませんでした');
        return;
      }
      // スタブURLでもそのまま遷移
      window.location.href = json.url;
    } catch {
      alert('Network error');
    } finally {
      setBusy('');
    }
  };

  return (
    <main data-page="pricing" className="mx-auto max-w-screen-lg space-y-6 p-6">
      <h1 className="text-xl font-semibold">料��プラン</h1>
      {me && (
        <div className="dark:dark-card-glass rounded border p-3 text-sm" data-qa="current-plan">
          現在のプラン: <strong>{me.plan}</strong> ({me.status})
          {me.currentPeriodEnd && (
            <span className="ml-2 text-muted-foreground dark:text-gray-400">
              次回更新日 {new Date(me.currentPeriodEnd).toLocaleDateString('ja-JP')}
            </span>
          )}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {ORDERED_PLANS.map((code) => {
          const plan = PLANS[code];
          const isCurrent = me?.plan === code && me?.status !== 'canceled' && me?.status !== 'none';
          const disabled = code === 'free' || !!busy;
          return (
            <div key={code} className="dark:dark-card-default rounded border p-4">
              <div className="text-lg font-semibold">{plan.name}</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">
                ¥{plan.priceJpy}
                <span className="text-sm font-normal"> / 朁E/span>
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <button
                type="button"
                className="mt-4 w-full rounded bg-primary px-3 py-2 text-primary-foreground disabled:opacity-60"
                disabled={code === 'free' || disabled}
                onClick={() => handleCheckout(code)}
                data-qa={`buy-${code}`}
              >
                {code === 'free'
                  ? '含まれてぁE��ぁE
                  : busy === code
                  ? '準備中…'
                  : isCurrent
                  ? '現在のプラン'
                  : '今すぐ�EじめめE}
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}

