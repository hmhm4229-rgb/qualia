'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

function toYmd(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${dd}`;
}

export default function OnboardingPage(){
  const r = useRouter();
  const [examDate, setExamDate] = useState('');
  const [mins, setMins] = useState(30);
  const [busy, setBusy] = useState(false);

  useEffect(()=>{
    // 30日後を初期値
    const d = new Date(); d.setDate(d.getDate()+30);
    setExamDate(toYmd(d));
  },[]);

  async function save(){
    setBusy(true);
    const ok = await fetch('/api/onboarding', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ examDate, dailyTargetMinutes: mins })
    }).then(r=>r.ok).catch(()=>false);
    setBusy(false);
    if (!ok) { alert('保存に失敗しました'); return; }
    r.push('/dashboard');
  }

  return (
    <main data-page="onboarding" className="mx-auto max-w-screen-sm p-6 space-y-4">
      <h1 className="text-xl font-semibold">はじめる準備</h1>
      <div className="dark:dark-card-default rounded border p-4 space-y-3">
        <label className="block text-sm">
          受験日
          <input type="date" className="mt-1 w-full rounded border px-3 py-2" value={examDate} onChange={e=>setExamDate(e.target.value)} data-qa="in-exam" />
        </label>
        <label className="block text-sm">
          1日の学習目標（�E�E�E          <input type="number" min={5} max={180} className="mt-1 w-32 rounded border px-3 py-2" value={mins} onChange={e=>setMins(Number(e.target.value || 30))} data-qa="in-mins" />
        </label>
        <button className="rounded bg-primary text-primary-foreground px-4 py-2" onClick={save} disabled={busy} data-qa="btn-start">
          {busy ? '保存中…' : 'はじめめE}
        </button>
      </div>
    </main>
  );
}

