'use client';
import { useEffect, useMemo, useState, useCallback } from 'react';
import { SUBJECT_LABEL, SubjectKey } from '@/lib/subjects';

type SubjectRow = { key: SubjectKey; label: string; score: number };
type TagRow = { tag: string; total: number; correct: number; acc: number; subjectKey: SubjectKey };
type Recommendation = { title: string; filters: Record<string, unknown> };

function HeatCell({ acc }: { acc: number }) {
  const hue = Math.round((acc / 100) * 120); // 0=red 120=green
  return (
    <div
      className="px-2 py-1 rounded text-xs text-white text-center"
      style={{ backgroundColor: `hsl(${hue} 70% 40%)` }}
    >
      {acc}%
    </div>
  );
}

export default function MockReportPage({ params }: { params: Promise<{ id: string }> }) {
  const [data, setData] = useState<{
    subjects: SubjectRow[];
    tags: TagRow[];
    recommendations: Recommendation[];
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');

  useEffect(() => {
    async function unwrap() {
      const { id } = await params;
      setSessionId(id);
    }
    void unwrap();
  }, [params]);

  const load = useCallback(async () => {
    if (!sessionId) return;
    const j = await fetch(`/api/mock/sessions/${sessionId}/report`).then(r => r.json());
    setData(j);
  }, [sessionId]);

  useEffect(() => {
    void load();
  }, [load]);

  const grouped = useMemo(() => {
    const g: Record<SubjectKey, TagRow[]> = { law: [], physchem: [], property_fire: [] };
    data?.tags.forEach(t => g[t.subjectKey].push(t));
    (Object.keys(g) as SubjectKey[]).forEach(k => g[k].sort((a, b) => a.acc - b.acc));
    return g;
  }, [data]);

  async function startRecommended(rec: Recommendation) {
    setBusy(true);
    const res = await fetch('/api/mock/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filters: rec.filters })
    })
      .then(r => r.json())
      .catch(() => null);
    setBusy(false);
    if (res?.sessionId) location.href = `/drill?session=${res.sessionId}`;
  }

  if (!data) return <main className="p-6" data-page="mock-report">読み込み中…</main>;

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-6" id="main" data-page="mock-report">
      <h1 className="text-lg font-semibold">模試の解析レポート</h1>

      <section className="rounded border p-4">
        <div className="text-sm font-medium mb-2">科目別スコア</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {data.subjects.map(s => (
            <div key={s.key} className="rounded border p-3">
              <div className="text-sm text-gray-600 dark:text-gray-400">{s.label}</div>
              <div className="mt-1 text-2xl font-semibold">{s.score}%</div>
              {s.score < 40 && <div className="mt-1 text-xs text-red-600 dark:text-red-400">※ 足切りの可能性</div>}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded border p-4">
        <div className="text-sm font-medium mb-2">タグ別ヒートマップ（最近の回答200件）</div>
        {(Object.keys(grouped) as SubjectKey[]).map(sk => (
          <div key={sk} className="mb-4">
            <div className="text-sm font-medium mb-1">{SUBJECT_LABEL[sk]}</div>
            <div className="overflow-x-auto -mx-3 sm:mx-0">
              <table className="min-w-[640px] w-full text-sm">
                <thead className="text-gray-500 dark:text-gray-400">
                  <tr>
                    <th className="p-2 text-left w-[55%]">タグ</th>
                    <th className="p-2 text-right w-[15%]">回数</th>
                    <th className="p-2 text-right w-[15%]">正解</th>
                    <th className="p-2 w-[15%]">正答率</th>
                  </tr>
                </thead>
                <tbody>
                  {grouped[sk].length ? (
                    grouped[sk].map(t => (
                      <tr key={t.tag} className="border-t">
                        <td className="p-2">{t.tag}</td>
                        <td className="p-2 text-right tabular-nums">{t.total}</td>
                        <td className="p-2 text-right tabular-nums">{t.correct}</td>
                        <td className="p-2">
                          <HeatCell acc={t.acc} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="p-2 text-gray-500 dark:text-gray-400" colSpan={4}>
                        データが不足しています
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      <section className="rounded border p-4">
        <div className="text-sm font-medium mb-2">推奨ドリル</div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(data.recommendations || []).map((rec, i) => (
            <div key={i} className="rounded border p-3">
              <div className="font-medium">{rec.title}</div>
              <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                タグ: {((rec.filters.tags as string[]) || []).join(', ') || '—'}
              </div>
              <button
                disabled={busy}
                onClick={() => startRecommended(rec)}
                className="mt-2 rounded bg-indigo-600 text-white px-4 py-2 text-sm min-h-[44px] disabled:opacity-50"
              >
                弱点ドリルを開始
              </button>
            </div>
          ))}
          {(!data.recommendations || data.recommendations.length === 0) && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              推奨ドリルはありません（十分に良好です）。
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
