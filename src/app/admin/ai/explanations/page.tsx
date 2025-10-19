'use client';
import { useEffect, useState } from 'react';

type Row = { id:string; questionId:string; draftMd:string; status:string; createdAt:string };

export default function AiDraftList(){
  const [items, setItems] = useState<Row[]>([]);
  const [qid, setQid] = useState('');
  const [busy, setBusy] = useState<string>('');

  async function load(){
    const j = await fetch('/api/admin/ai/explanations/list').then(r=>r.json());
    setItems(j.items || []);
  }
  useEffect(()=>{ load(); },[]);

  async function gen(){
    if (!qid) return;
    setBusy('gen');
    await fetch('/api/admin/ai/explanations/generate', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ questionId: qid }) });
    setBusy('');
    setQid('');
    load();
  }
  async function act(id:string, action:'approve'|'reject'|'regenerate'){
    setBusy(id+action);
    await fetch(`/api/admin/ai/explanations/${id}`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action }) });
    setBusy('');
    load();
  }

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-4" data-page="admin-ai-explanations">
      <h1 className="text-lg font-semibold">AI隗｣隱ｬ繝峨Λ繝輔ヨ</h1>

      <section className="rounded border p-4 flex flex-wrap items-center gap-2">
        <input className="rounded border px-2 py-1 text-sm" placeholder="questionId 繧貞・蜉・ value={qid} onChange={e=>setQid(e.target.value)} />
        <button onClick={gen} disabled={!qid || busy==='gen'} className="rounded bg-primary text-white px-3 py-1.5 text-sm min-h-[36px]">
          {busy==='gen' ? '逕滓・荳ｭ窶ｦ' : '逕滓・'}
        </button>
        <p className="text-xs text-gray-500">窶ｻ 繧ｭ繝ｼ譛ｪ險ｭ螳壽凾縺ｯ繝繝溘・譁・〒逕滓・縺輔ｌ縺ｾ縺呻ｼ域価隱阪ユ繧ｹ繝亥庄・峨・/p>
      </section>

      <section className="rounded border overflow-x-auto">
        <table className="min-w-[800px] w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Question</th>
              <th className="p-2 text-left">Draft</th>
              <th className="p-2 text-right">謫堺ｽ・/th>
            </tr>
          </thead>
          <tbody>
            {items.map(it=>(
              <tr key={it.id} className="border-t align-top">
                <td className="p-2">{it.status}</td>
                <td className="p-2">
                  <code className="text-xs">{it.questionId}</code>
                </td>
                <td className="p-2 whitespace-pre-wrap text-xs">{it.draftMd.slice(0,600)}{it.draftMd.length>600?'窶ｦ':''}</td>
                <td className="p-2 text-right space-x-2">
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>act(it.id,'regenerate')} disabled={busy===it.id+'regenerate'}>蜀咲函謌・/button>
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>act(it.id,'reject')} disabled={busy===it.id+'reject'}>蜊ｴ荳・/button>
                  <button className="rounded bg-primary text-white px-2 py-1 text-xs" onClick={()=>act(it.id,'approve')} disabled={busy===it.id+'approve'}>謇ｿ隱・/button>
                </td>
              </tr>
            ))}
            {items.length===0 && <tr><td className="p-3 text-gray-600" colSpan={4}>繝峨Λ繝輔ヨ縺ｯ縺ｾ縺縺ゅｊ縺ｾ縺帙ｓ縲・/td></tr>}
          </tbody>
        </table>
      </section>

      <p className="text-xs text-gray-500">謇ｿ隱阪☆繧九→蝠城｡後・縲瑚ｧ｣隱ｬ縲阪↓蜿肴丐縺輔ｌ縲∝ｭｦ鄙堤判髱｢縺ｫ陦ｨ遉ｺ縺輔ｌ縺ｾ縺呻ｼ・I繝峨Λ繝輔ヨ縺ｯ逶｣菫ｮ縺悟ｿ・ｦ・ｼ峨・/p>
    </main>
  );
}

