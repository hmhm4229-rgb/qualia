'use client';
import { useEffect, useState } from 'react';

type Row = { id:string; email:string; subject:string; body:string; status:'open'|'pending'|'closed'; createdAt:string };

export default function AdminSupportPage(){
  const [status, setStatus] = useState<'open'|'pending'|'closed'>('open');
  const [rows, setRows] = useState<Row[]>([]);
  const [busyId, setBusyId] = useState<string>('');

  async function load(){
    const j = await fetch('/api/admin/support/tickets?status='+status).then(r=>r.json()).catch(()=>({items:[]}));
    setRows(j.items||[]);
  }
  useEffect(()=>{ load(); }, [status]);

  async function setState(id:string, s:'open'|'pending'|'closed'){
    setBusyId(id);
    await fetch('/api/admin/support/tickets', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id, status: s }) });
    setBusyId('');
    load();
  }

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-4" data-page="admin-support">
      <h1 className="text-lg font-semibold">Support Tickets</h1>
      <div className="flex items-center gap-2">
        <label className="text-sm">状態
          <select className="ml-2 rounded border px-2 py-1" value={status} onChange={e=>setStatus(e.target.value as 'open'|'pending'|'closed')}>
            <option value="open">open</option><option value="pending">pending</option><option value="closed">closed</option>
          </select>
        </label>
        <button className="ml-auto rounded border px-3 py-1 text-sm" onClick={load}>更新</button>
      </div>
      <div className="rounded border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-muted-foreground"><tr><th className="p-2 text-left">作成</th><th className="p-2 text-left">メール</th><th className="p-2 text-left">件名</th><th className="p-2 text-left">内容</th><th className="p-2 text-right">操作</th></tr></thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id} className="border-t align-top">
                <td className="p-2">{new Date(r.createdAt).toLocaleString('ja-JP')}</td>
                <td className="p-2">{r.email}</td>
                <td className="p-2">{r.subject}</td>
                <td className="p-2 whitespace-pre-wrap">{r.body}</td>
                <td className="p-2 text-right space-x-1">
                  <button className="rounded border px-2 py-1 text-xs" disabled={busyId===r.id} onClick={()=>setState(r.id,'pending')}>pending</button>
                  <button className="rounded border px-2 py-1 text-xs" disabled={busyId===r.id} onClick={()=>setState(r.id,'closed')}>close</button>
                  <button className="rounded border px-2 py-1 text-xs" disabled={busyId===r.id} onClick={()=>setState(r.id,'open')}>reopen</button>
                </td>
              </tr>
            ))}
            {rows.length===0 && <tr><td className="p-2 text-sm text-muted-foreground" colSpan={5}>チケットなし</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
