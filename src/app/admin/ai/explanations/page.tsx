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
      <h1 className="text-lg font-semibold">AI解説ドラフト</h1>

      <section className="rounded border p-4 flex flex-wrap items-center gap-2">
        <input className="rounded border px-2 py-1 text-sm" placeholder="questionId を入力" value={qid} onChange={e=>setQid(e.target.value)} />
        <button onClick={gen} disabled={!qid || busy==='gen'} className="rounded bg-primary text-primary-foreground px-3 py-1.5 text-sm min-h-[36px]">
          {busy==='gen' ? '生成中…' : '生成'}
        </button>
        <p className="text-xs text-muted-foreground">※ キー未設定時はダミー文字列が生成されます（承認テスト可能）</p>
      </section>

      <section className="rounded border overflow-x-auto">
        <table className="min-w-[800px] w-full text-sm">
          <thead className="bg-secondary">
            <tr>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Question</th>
              <th className="p-2 text-left">Draft</th>
              <th className="p-2 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map(it=>(
              <tr key={it.id} className="border-t align-top">
                <td className="p-2">{it.status}</td>
                <td className="p-2">
                  <code className="text-xs">{it.questionId}</code>
                </td>
                <td className="p-2 whitespace-pre-wrap text-xs">{it.draftMd.slice(0,600)}{it.draftMd.length>600?'…':''}</td>
                <td className="p-2 text-right space-x-2">
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>act(it.id,'regenerate')} disabled={busy===it.id+'regenerate'}>再生成</button>
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>act(it.id,'reject')} disabled={busy===it.id+'reject'}>却下</button>
                  <button className="rounded bg-primary text-primary-foreground px-2 py-1 text-xs" onClick={()=>act(it.id,'approve')} disabled={busy===it.id+'approve'}>承認</button>
                </td>
              </tr>
            ))}
            {items.length===0 && <tr><td className="p-3 text-muted-foreground" colSpan={4}>ドラフトはまだありません。</td></tr>}
          </tbody>
        </table>
      </section>

      <p className="text-xs text-muted-foreground">承認すると問題の「解説」に反映され、学習画面に表示されます。AIドラフトは監修が必要です。</p>
    </main>
  );
}

