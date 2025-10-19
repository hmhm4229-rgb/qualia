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
  if (!data) return <main className="p-6">隱ｭ縺ｿ霎ｼ縺ｿ荳ｭ窶ｦ</main>;

  const spark = (data.ttfd?.daily || []).map((d: DailyData) => d.p50 || 0);

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-6" data-page="kpi">
      <h1 className="text-lg font-semibold">KPI繝繝・す繝･繝懊・繝・/h1>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="rounded border p-4">
          <div className="text-sm text-gray-600">TTFD p50・井ｸｭ螟ｮ蛟､・・/div>
          <div className="text-3xl font-bold tabular-nums">
            {data.ttfd?.overall?.p50 ?? 0}s
          </div>
          <div className="text-xs text-gray-500">
            繧ｵ繝ｳ繝励Ν {data.ttfd?.overall?.count ?? 0}
          </div>
        </div>
        <div className="rounded border p-4">
          <div className="text-sm text-gray-600">TTFD p95</div>
          <div className="text-3xl font-bold tabular-nums">
            {data.ttfd?.overall?.p95 ?? 0}s
          </div>
        </div>
        <div className="rounded border p-4">
          <div className="text-sm text-gray-600">逶ｮ讓呻ｼ遺王30s・蛾＃謌撰ｼ・/div>
          <div
            className={`text-2xl font-semibold ${
              (data.ttfd?.overall?.p50 ?? 999) <= 30
                ? 'text-emerald-600'
                : 'text-red-600'
            }`}
          >
            {(data.ttfd?.overall?.p50 ?? 999) <= 30 ? 'OK' : '隕∵隼蝟・}
          </div>
        </div>
      </section>

      <section className="rounded border p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">TTFD 譌･谺｡ p50・育峩霑・4譌･・・/div>
          <div className="text-xs text-gray-500">蟆上＆縺・⊇縺ｩ濶ｯ縺・/div>
        </div>
        <div className="mt-2 text-primary">
          <Sparkline data={spark} />
        </div>
      </section>

      <section className="rounded border p-4">
        <div className="text-sm text-gray-600 mb-2">CTA 繧ｯ繝ｪ繝・け謨ｰ・育峩霑・譌･・・/div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th>繧､繝吶Φ繝・/th>
              <th>蝗樊焚</th>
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

