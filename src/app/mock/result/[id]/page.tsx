'use client';
import { useEffect, useState } from 'react';

function Bar({ label, pct }: { label: string; pct: number }) {
  return (
    <div className="text-sm">
      <div className="flex items-center justify-between">
        <div>{label}</div><div className="tabular-nums">{pct}%</div>
      </div>
      <div className="h-2 bg-muted rounded">
        <div className={`h-2 rounded ${pct < 40 ? 'bg-red-500' : 'bg-primary'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function MockResult({ params }: { params: Promise<{ id: string }> }) {
  const [data, setData] = useState<{ scoreOverall: number; perSubject: Record<string, number>; flaggedSubjects: string[] } | null>(null);
  const [id, setId] = useState<string>('');

  useEffect(() => {
    params.then(p => setId(p.id));
  }, [params]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const j = await fetch(`/api/mock/sessions/${id}/result`).then(r => r.json()).catch(() => null);
      setData(j);
    })();
  }, [id]);

  if (!data) return <main className="p-6">Loading...</main>;

  const weak = (data.flaggedSubjects || []) as string[];
  const top = weak[0] || 'law';

  return (
    <main data-page="mock-result" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-lg font-semibold">Mock Exam Result</h1>
      <div className="rounded border p-4">
        <div className="text-sm text-muted-foreground">Overall Score</div>
        <div className="text-3xl font-bold tabular-nums">{data.scoreOverall}%</div>
      </div>

      <div className="rounded border p-4 space-y-3">
        <Bar label="Law" pct={data.perSubject?.law ?? 0} />
        <Bar label="Physical Chemistry" pct={data.perSubject?.physchem ?? 0} />
        <Bar label="Properties & Fire" pct={data.perSubject?.property_fire ?? 0} />
        {weak.length > 0 ? (
          <div className="text-sm text-red-700">Weak areas: {weak.join(' / ')}</div>
        ) : <div className="text-sm text-emerald-700">No weak areas!</div>}
      </div>

      <a className="inline-block rounded bg-primary text-primary-foreground px-4 py-2" href={`/drill?subject=${top}&wrongFirst=1`} data-qa="cta-weakness">
        Practice Weak Areas
      </a>
    </main>
  );
}
