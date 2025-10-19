'use client';

import { useEffect, useState } from 'react';

type RecoType = {
  targetQuestions: number;
  targetMinutes: number;
  reasons: string[];
  plan: 'free'|'light'|'pro';
  limit: number;
};

type SavedType = {
  targetQuestions: number | null;
  targetMinutes: number | null;
  completedQuestions: number;
  streak: number;
} | null;

export default function MissionWidget() {
  const [reco, setReco] = useState<RecoType | null>(null);
  const [saved, setSaved] = useState<SavedType>(null);
  const [q, setQ] = useState<number>(0);
  const [m, setM] = useState<number>(0);
  const [busy, setBusy] = useState(false);

  async function load(){
    const j = await fetch('/api/missions/today').then(r=>r.json());
    setReco(j.recommended); setSaved(j.saved);
    const tq = j.saved?.targetQuestions ?? j.recommended?.targetQuestions ?? 10;
    const tm = j.saved?.targetMinutes ?? j.recommended?.targetMinutes ?? 10;
    setQ(tq); setM(tm);
  }
  useEffect(()=>{ load(); },[]);

  async function apply(){
    setBusy(true);
    await fetch('/api/missions/apply', {
      method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ targetQuestions: q, targetMinutes: m })
    });
    setBusy(false);
  }

  if (!reco && !saved) return <div className="dark:dark-card-default rounded border p-4" data-qa="mission-widget">隱ｭ縺ｿ霎ｼ縺ｿ荳ｭ窶ｦ</div>;

  return (
    <section className="dark:dark-card-default rounded border p-4" aria-labelledby="today-mission" data-qa="mission-widget">
      <div id="today-mission" className="text-sm font-medium mb-2">莉頑律縺ｮ繝溘ャ繧ｷ繝ｧ繝ｳ</div>
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded border p-3">
          <div className="text-xs text-gray-500 dark:text-gray-400">雉ｪ蝠乗焚・育岼讓呻ｼ・/div>
          <div className="flex items-center gap-2 mt-1">
            <input type="number" min={5} max={100} value={q} onChange={e=>setQ(Number(e.target.value))}
              className="w-24 rounded border px-2 py-1" data-qa="input-questions" />
            <button className="rounded border px-2 py-1 text-sm" onClick={()=>setQ(q+5)}>+5</button>
            <button className="rounded border px-2 py-1 text-sm" onClick={()=>setQ(Math.max(5,q-5))}>-5</button>
          </div>
        </div>
        <div className="rounded border p-3">
          <div className="text-xs text-gray-500 dark:text-gray-400">蟄ｦ鄙呈凾髢難ｼ亥・・・/div>
          <div className="flex items-center gap-2 mt-1">
            <input type="number" min={5} max={120} value={m} onChange={e=>setM(Number(e.target.value))}
              className="w-24 rounded border px-2 py-1" data-qa="input-minutes" />
            <button className="rounded border px-2 py-1 text-sm" onClick={()=>setM(m+5)}>+5</button>
            <button className="rounded border px-2 py-1 text-sm" onClick={()=>setM(Math.max(5,m-5))}>-5</button>
          </div>
        </div>
        <div className="rounded border p-3">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">謠先｡育炊逕ｱ</div>
          <ul className="text-xs text-gray-700 list-disc pl-4">
            {(reco?.reasons||[]).map((r:string,i:number)=><li key={i}>{r}</li>)}
          </ul>
          <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">繝励Λ繝ｳ・嘴reco?.plan} / 荳企剞・嘴reco?.limit}蝠・/div>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={apply} disabled={busy} className="rounded bg-primary text-white px-4 py-2 text-sm min-h-[44px]" data-qa="btn-apply">
          縺薙・險ｭ螳壹〒髢句ｧ・        </button>
        <a href="/drill" className="rounded border px-4 py-2 text-sm min-h-[44px] flex items-center">蠑ｱ轤ｹ繝峨Μ繝ｫ縺ｸ</a>
      </div>
    </section>
  );
}

