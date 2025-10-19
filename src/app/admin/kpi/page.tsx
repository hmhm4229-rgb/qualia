'use client';
import { useEffect, useState } from 'react';
import Sparkline from '@/components/Sparkline';

type DailyData = { date: string; p50: number; p95: number; count: number };
type OverallData = { p50: number; p95: number; count: number };
type CtaData = { name: string; count: number };
type KpiData = {
  ttfd?: {
    daily?: DailyData[];
    overall?: OverallData;
  };
  cta?: CtaData[];
};

export default function KpiPage() {
  const [data, setData] = useState<KpiData | null>(null);
  useEffect(() => {
    fetch('/api/admin/kpi/summary')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);
  if (!data) return <main className="p-6">読み込み中…</main>;

  const spark = (data.ttfd?.daily || []).map((d: DailyData) => d.p50 || 0);

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-6" data-page="kpi">
      <h1 className="text-lg font-semibold">KPIダッシュボード</h1>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="rounded border p-4">
          <div className="text-sm text-muted-foreground">TTFD p50（中央値）</div>
          <div className="text-3xl font-bold tabular-nums">
            {data.ttfd?.overall?.p50 ?? 0}s
          </div>
          <div className="text-xs text-muted-foreground">
            サンプル {data.ttfd?.overall?.count ?? 0}
          </div>
        </div>
        <div className="rounded border p-4">
          <div className="text-sm text-muted-foreground">TTFD p95</div>
          <div className="text-3xl font-bold tabular-nums">
            {data.ttfd?.overall?.p95 ?? 0}s
          </div>
        </div>
        <div className="rounded border p-4">
          <div className="text-sm text-muted-foreground">目標（≤30s）達成</div>
          <div
            className={`text-2xl font-semibold ${
              (data.ttfd?.overall?.p50 ?? 999) <= 30
                ? 'text-emerald-600'
                : 'text-red-600'
            }`}
          >
            {(data.ttfd?.overall?.p50 ?? 999) <= 30 ? 'OK' : '要改善'}
          </div>
        </div>
      </section>

      <section className="rounded border p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">TTFD 日次 p50（直近14日）</div>
          <div className="text-xs text-muted-foreground">小さいほど良い</div>
        </div>
        <div className="mt-2 text-primary">
          <Sparkline data={spark} />
        </div>
      </section>

      <section className="rounded border p-4">
        <div className="text-sm text-muted-foreground mb-2">CTA クリック数（直近7日）</div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th>イベント</th>
              <th>回数</th>
            </tr>
          </thead>
          <tbody>
            {(data.cta || []).map((c: CtaData) => (
              <tr key={c.name}>
                <td>{c.name}</td>
                <td className="tabular-nums">{c.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

