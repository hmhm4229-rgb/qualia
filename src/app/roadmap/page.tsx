'use client';
import { useEffect, useState } from 'react';

type Plan = {
  examDate: string;
  daysToExam: number;
  target: { questionsPerDay:number; minutesPerDay:number };
  today: Array<{ title: string; filters?: unknown; kind?: string }>;
  thisWeek: Array<{ title: string; filters?: unknown; kind?: string }>;
  untilExam: Array<{ week:number; title:string; actions:string[] }>;
};

export default function RoadmapPage(){
  const [plan, setPlan] = useState<Plan|null>(null);
  const [exam, setExam] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string>('');

  async function load(){
    const j = await fetch('/api/roadmap/plan').then(r=>r.json());
    setPlan(j);
    setExam(j.examDate?.slice(0,10) || '');
  }
  useEffect(()=>{ load(); },[]);

  async function saveExam(){
    setSaving(true);
    await fetch('/api/settings/exam', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ examDate: exam }) });
    setSaving(false);
    load();
  }

  async function startDrill(filters: unknown){
    setBusy('drill');
    // /api/drill/start が無ぁE��合�E /drill へフォールバック
    const r = await fetch('/api/drill/start', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ filters })
    }).then(r=>r.json()).catch(()=>null);
    setBusy('');
    if (r?.sessionId) location.href = `/drill?session=${r.sessionId}`;
    else location.href = '/drill';
  }

  if (!plan) return <main className="p-6">読み込み中…</main>;

  return (
    <main className="mx-auto max-w-screen-md p-6 space-y-6" data-page="roadmap">
      <h1 className="text-lg font-semibold">学習ジャーニ�E</h1>

      <section className="dark:dark-card-default rounded border p-4 flex flex-wrap items-center gap-3">
        <div className="text-sm">
          <div>試験日</div>
          <div className="text-xl font-semibold">{plan.examDate.slice(0,10)}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">残り <span className="font-semibold">{plan.daysToExam}</span> 日</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <input type="date" value={exam} onChange={e=>setExam(e.target.value)} className="rounded border px-2 py-1 text-sm" data-qa="input-exam-date" />
          <button onClick={saveExam} disabled={saving} className="rounded border px-3 py-1.5 text-sm" data-qa="btn-save-exam">{saving?'保存中…':'更新'}</button>
        </div>
      </section>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">今日めE��こと�E�約{plan.target.minutesPerDay}刁E/ {plan.target.questionsPerDay}問！E/div>
        <div className="flex flex-col gap-2">
          {plan.today.map((t, i)=>(
            <div key={i} className="flex items-center justify-between gap-3 rounded border p-3">
              <div className="text-sm">{t.title}</div>
              <button disabled={busy==='drill'} onClick={()=>startDrill(t.filters||{})} className="rounded bg-primary text-primary-foreground px-3 py-1.5 text-sm min-h-[36px]">今すぐ開姁E/button>
            </div>
          ))}
        </div>
      </section>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">今週の計画</div>
        <ul className="space-y-2 text-sm">
          {plan.thisWeek.map((t, i)=>(
            <li key={i} className="rounded border p-3 flex items-center justify-between">
              <span>{t.title || (t.kind==='mock' ? '模試�E�E5刁E��E : 'ドリル')}</span>
              {t.kind==='mock'
                ? <a className="rounded border px-3 py-1.5 text-sm" href="/mock">模試へ</a>
                : <button className="rounded border px-3 py-1.5 text-sm" onClick={()=>startDrill(t.filters||{})}>ドリル開姁E/button>}
            </li>
          ))}
          {plan.thisWeek.length===0 && <li className="text-gray-600 dark:text-gray-400">今週の提案�Eありません、E/li>}
        </ul>
      </section>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">試験日までのロード�EチE�E</div>
        <div className="grid sm:grid-cols-2 gap-3">
          {plan.untilExam.map(w=>(
            <div key={w.week} className="rounded border p-3">
              <div className="font-medium">{w.title}</div>
              <ul className="mt-1 text-sm list-disc pl-5">
                {w.actions.map((a,i)=><li key={i}>{a}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

