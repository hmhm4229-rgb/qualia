'use client';
import { useEffect, useState } from 'react';
import { simpleDiff } from '@/lib/diff';

type Item = { draftId:string; questionId:string; stem:string; old:string; now:string };

export default function BatchExplainPage(){
  const [subject, setSubject] = useState<'law'|'physchem'|'property_fire'>('law');
  const [tags, setTags] = useState<string>('');
  const [onlyMissing, setOnlyMissing] = useState(true);
  const [limit, setLimit] = useState(20);
  const [busy, setBusy] = useState<string>('');
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  async function runBatch(overwriteDraft=false){
    setBusy('batch');
    const payload = {
      subjectKey: subject,
      tags: tags.split('|').map(s=>s.trim()).filter(Boolean),
      onlyMissing, limit, overwriteDraft
    };
    await fetch('/api/admin/ai/explanations/batch', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    setBusy('');
    void loadList();
  }

  async function loadList(){
    const p = new URLSearchParams({ subject });
    const firstTag = tags.split('|').map(s=>s.trim()).filter(Boolean)[0] || '';
    if (firstTag) p.set('tag', firstTag);
    const j = await fetch(`/api/admin/ai/explanations/for-approval?${p}`).then(r=>r.json());
    setItems(j.items || []);
    setSelected({});
  }

  async function bulk(action:'approve'|'reject'|'regenerate'){
    const ids = Object.entries(selected).filter(([,v])=>v).map(([k])=>k);
    if (ids.length===0) return;
    setBusy(action);
    await fetch('/api/admin/ai/explanations/bulk', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action, draftIds: ids }) });
    setBusy('');
    void loadList();
  }

  useEffect(()=>{ loadList(); }, [subject]);

  return (
    <main className="mx-auto max-w-screen-xl p-6 space-y-4" data-page="admin-ai-batch">
      <h1 className="text-lg font-semibold">AI隗｣隱ｬ繝峨Λ繝輔ヨ・壹ヰ繝・メ逕滓・縺ｨ蟾ｮ蛻・/h1>

      <section className="rounded border p-4 flex flex-wrap items-center gap-2">
        <select value={subject} onChange={e=>setSubject(e.target.value as 'law'|'physchem'|'property_fire')} className="rounded border px-2 py-1 text-sm">
          <option value="law">豕穂ｻ､</option>
          <option value="physchem">迚ｩ逅・・蛹門ｭｦ</option>
          <option value="property_fire">諤ｧ雉ｪ繝ｻ豸育↓</option>
        </select>
        <input className="rounded border px-2 py-1 text-sm w-64" placeholder="繧ｿ繧ｰ・・ 蛹ｺ蛻・ｊ縲∫ｩｺ縺ｧ蜈ｨ莉ｶ・・ value={tags} onChange={e=>setTags(e.target.value)} />
        <label className="text-sm inline-flex items-center gap-2"><input type="checkbox" checked={onlyMissing} onChange={e=>setOnlyMissing(e.target.checked)} />隗｣隱ｬ縺ｪ縺励・縺ｿ</label>
        <input type="number" min={1} max={100} className="rounded border px-2 py-1 text-sm w-24" value={limit} onChange={e=>setLimit(Number(e.target.value))} />
        <button onClick={()=>runBatch(false)} disabled={busy==='batch'} className="rounded bg-primary text-white px-3 py-1.5 text-sm">{busy==='batch'?'逕滓・荳ｭ窶ｦ':'荳諡ｬ逕滓・'}</button>
        <button onClick={()=>runBatch(true)} className="rounded border px-3 py-1.5 text-sm">譌｢蟄倥ラ繝ｩ繝輔ヨ繧剃ｸ頑嶌縺阪＠縺ｦ逕滓・</button>
        <button onClick={loadList} className="rounded border px-3 py-1.5 text-sm">荳隕ｧ繧呈峩譁ｰ</button>
        <p className="text-xs text-gray-500">窶ｻ 繧ｭ繝ｼ譛ｪ險ｭ螳壽凾縺ｯ繝繝溘・譁・ｫ縺ｧ逕滓・縺輔ｌ縺ｾ縺吶・/p>
      </section>

      <section className="rounded border p-2 overflow-x-auto">
        <table className="min-w-[1000px] w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-2"><input type="checkbox" onChange={e=>{
                const all = e.target.checked; const next:Record<string,boolean> = {};
                items.forEach(it=> next[it.draftId]=all); setSelected(next);
              }}/></th>
              <th className="p-2 text-left">Question</th>
              <th className="p-2 text-left">蟾ｮ蛻・・繝ｬ繝薙Η繝ｼ</th>
            </tr>
          </thead>
          <tbody>
            {items.map(it=>{
              const diffRows = simpleDiff(it.old, it.now);
              return (
                <tr key={it.draftId} className="border-t align-top">
                  <td className="p-2"><input type="checkbox" checked={!!selected[it.draftId]} onChange={e=>setSelected({...selected, [it.draftId]: e.target.checked})} /></td>
                  <td className="p-2 w-[28%]">
                    <div className="text-xs text-gray-500">{it.questionId}</div>
                    <div className="text-sm whitespace-pre-wrap">{it.stem.slice(0,240)}{it.stem.length>240?'窶ｦ':''}</div>
                  </td>
                  <td className="p-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded border p-2">
                        <div className="text-xs font-medium mb-1">譌ｧ・育樟陦瑚ｧ｣隱ｬ・・/div>
                        <pre className="text-xs whitespace-pre-wrap">{it.old || '・医↑縺暦ｼ・}</pre>
                      </div>
                      <div className="rounded border p-2">
                        <div className="text-xs font-medium mb-1">譁ｰ・医ラ繝ｩ繝輔ヨ・・/div>
                        <pre className="text-xs whitespace-pre-wrap">
                          {diffRows.map((r,i)=>
                            <span key={i} style={{ display:'block', background: r.t==='+' ? '#ECFDF5' : r.t==='-' ? '#FEF2F2' : 'transparent'}}>
                              {r.t!==' ' ? (r.t+' ') : ''}{r.text}
                            </span>
                          )}
                        </pre>
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
            {items.length===0 && <tr><td className="p-3 text-gray-600" colSpan={3}>謇ｿ隱榊ｾ・■縺ｮ繝峨Λ繝輔ヨ縺ｯ縺ゅｊ縺ｾ縺帙ｓ縲・/td></tr>}
          </tbody>
        </table>
      </section>

      <section className="rounded border p-4 flex flex-wrap items-center gap-2">
        <button onClick={()=>bulk('approve')} disabled={busy==='approve'} className="rounded bg-primary text-white px-3 py-1.5 text-sm">驕ｸ謚槭ｒ荳諡ｬ謇ｿ隱・/button>
        <button onClick={()=>bulk('reject')} className="rounded border px-3 py-1.5 text-sm">驕ｸ謚槭ｒ蜊ｴ荳・/button>
        <button onClick={()=>bulk('regenerate')} className="rounded border px-3 py-1.5 text-sm">驕ｸ謚槭ｒ蜀咲函謌・/button>
        <span className="text-xs text-gray-500">窶ｻ 謇ｿ隱阪☆繧九→ question.explanation 縺ｫ蜿肴丐縺輔ｌ縺ｾ縺吶・/span>
      </section>
    </main>
  );
}

