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
    // /api/drill/start 縺檎┌縺・ｴ蜷医・ /drill 縺ｸ繝輔か繝ｼ繝ｫ繝舌ャ繧ｯ
    const r = await fetch('/api/drill/start', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ filters })
    }).then(r=>r.json()).catch(()=>null);
    setBusy('');
    if (r?.sessionId) location.href = `/drill?session=${r.sessionId}`;
    else location.href = '/drill';
  }

  if (!plan) return <main className="p-6">隱ｭ縺ｿ霎ｼ縺ｿ荳ｭ窶ｦ</main>;

  return (
    <main className="mx-auto max-w-screen-md p-6 space-y-6" data-page="roadmap">
      <h1 className="text-lg font-semibold">蟄ｦ鄙偵ず繝｣繝ｼ繝九・</h1>

      <section className="dark:dark-card-default rounded border p-4 flex flex-wrap items-center gap-3">
        <div className="text-sm">
          <div>隧ｦ鬨捺律</div>
          <div className="text-xl font-semibold">{plan.examDate.slice(0,10)}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">谿九ｊ <span className="font-semibold">{plan.daysToExam}</span> 譌･</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <input type="date" value={exam} onChange={e=>setExam(e.target.value)} className="rounded border px-2 py-1 text-sm" data-qa="input-exam-date" />
          <button onClick={saveExam} disabled={saving} className="rounded border px-3 py-1.5 text-sm" data-qa="btn-save-exam">{saving?'菫晏ｭ倅ｸｭ窶ｦ':'譖ｴ譁ｰ'}</button>
        </div>
      </section>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">莉頑律繧・ｋ縺薙→・育ｴкplan.target.minutesPerDay}蛻・/ {plan.target.questionsPerDay}蝠擾ｼ・/div>
        <div className="flex flex-col gap-2">
          {plan.today.map((t, i)=>(
            <div key={i} className="flex items-center justify-between gap-3 rounded border p-3">
              <div className="text-sm">{t.title}</div>
              <button disabled={busy==='drill'} onClick={()=>startDrill(t.filters||{})} className="rounded bg-primary text-white px-3 py-1.5 text-sm min-h-[36px]">莉翫☆縺宣幕蟋・/button>
            </div>
          ))}
        </div>
      </section>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">莉企ｱ縺ｮ險育判</div>
        <ul className="space-y-2 text-sm">
          {plan.thisWeek.map((t, i)=>(
            <li key={i} className="rounded border p-3 flex items-center justify-between">
              <span>{t.title || (t.kind==='mock' ? '讓｡隧ｦ・・5蛻・ｼ・ : '繝峨Μ繝ｫ')}</span>
              {t.kind==='mock'
                ? <a className="rounded border px-3 py-1.5 text-sm" href="/mock">讓｡隧ｦ縺ｸ</a>
                : <button className="rounded border px-3 py-1.5 text-sm" onClick={()=>startDrill(t.filters||{})}>繝峨Μ繝ｫ髢句ｧ・/button>}
            </li>
          ))}
          {plan.thisWeek.length===0 && <li className="text-gray-600 dark:text-gray-400">莉企ｱ縺ｮ謠先｡医・縺ゅｊ縺ｾ縺帙ｓ縲・/li>}
        </ul>
      </section>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">隧ｦ鬨捺律縺ｾ縺ｧ縺ｮ繝ｭ繝ｼ繝峨・繝・・</div>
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

