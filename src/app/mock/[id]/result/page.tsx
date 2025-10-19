'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { subjectName, type SubjectKey } from '@/lib/mock-score';

type Row = { key: string; name: string; answered: number; correct: number; percent: number };

export default function MockResultPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [loading, setLoading] = useState(true);
  const [overall, setOverall] = useState<number>(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [flagged, setFlagged] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;
    async function load() {
      // Submit to calculate scores
      await fetch(`/api/mock/sessions/${id}/submit`, { method: 'POST' }).catch(() => {});
      // Fetch results
      const r = await fetch(`/api/mock/sessions/${id}/score`).then(r => r.json()).catch(() => null);
      if (r) {
        setOverall(r.scoreOverall || 0);
        setRows(r.perSubject || []);
        setFlagged(r.flaggedSubjects || []);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <main className="p-6">採点中…</main>;

  return (
    <main data-page="mock-result" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-lg font-semibold">模試の結果</h1>
      <div className="rounded border p-4">
        <div className="text-sm text-muted-foreground">総合スコア</div>
        <div className="text-3xl font-bold tabular-nums">{overall}%</div>
      </div>

      <section className="rounded border p-4">
        <div className="text-sm text-muted-foreground mb-2">科目別</div>
        <ul className="space-y-3">
          {rows.map(r => {
            const over = r.percent >= 40;
            return (
              <li key={r.key} className={`rounded border p-3 ${over ? '' : 'border-red-300 bg-red-50'}`} data-qa={`row-${r.key}`}>
                <div className="flex items-center justify-between">
                  <div className="font-medium">{r.name}</div>
                  <div className={`tabular-nums font-semibold ${over ? '' : 'text-red-700'}`}>{r.percent}%</div>
                </div>
                <div className="mt-2 h-3 w-full rounded bg-muted relative overflow-hidden" aria-label={`${r.name}のスコア`}>
                  <div className={`${over ? 'bg-indigo-500' : 'bg-red-500'} h-3`} style={{ width: `${Math.min(100, Math.max(0, r.percent))}%` }} />
                </div>
                <div className="mt-1 text-xs text-muted-foreground tabular-nums">{r.correct}/{r.answered} 正解</div>
                {!over && (
                  <div className="mt-2">
                    <a
                      className="inline-block rounded bg-red-600 text-foreground px-3 py-1 text-sm"
                      href={`/drill?subject=${encodeURIComponent(r.key)}`}
                      data-qa={`cta-weak-${r.key}`}
                    >弱点ドリルへ</a>
                    <span className="ml-2 text-xs text-red-700">※ 足切り（40%未満）</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {flagged?.length ? (
        <div className="text-sm">
          <span className="text-muted-foreground mr-2">足切り科目：</span>
          {flagged.map(s => (
            <span key={s} className="inline-block rounded-full bg-red-100 text-red-700 px-2 py-0.5 text-xs mr-1">
              {subjectName(s as SubjectKey)}
            </span>
          ))}
        </div>
      ) : null}

      <div className="pt-2 flex gap-2">
        <a href={`/mock/${id}/review`} className="inline-block rounded border px-3 py-2 text-sm" data-qa="cta-review-only-wrong">
          間違えた問題だけ復習
        </a>
        <a href={`/mock/report/${id}`} className="inline-block rounded border px-3 py-2 text-sm" data-qa="cta-analysis-report">
          解析レポートを見る
        </a>
      </div>
    </main>
  );
}
