'use client';
import { useEffect, useState } from 'react';
import { track } from '@/lib/analytics';

type Ticket = { id:string; subject:string; status:'open'|'pending'|'closed'; createdAt:string };

export default function SupportPage(){
  const [faq, setFaq] = useState<Array<{id:string;q:string;a:string}>>([]);
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);

  async function load(){
    const f = await fetch('/api/support/faq').then(r=>r.json()).catch(()=>({items:[]}));
    setFaq(f.items||[]);
    const t = await fetch('/api/support/tickets').then(r=>r.json()).catch(()=>({items:[]}));
    setTickets(t.items||[]);
  }
  useEffect(()=>{ load(); track('cta:open_support'); },[]);

  async function submit(){
    setMsg(''); setBusy(true);
    const res = await fetch('/api/support/tickets',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, subject, body }) });
    setBusy(false);
    if (!res.ok){ setMsg('送信に失敗しました（しばらくして再度お試しください）'); return; }
    setMsg('送信しました。返信までしばらくお待ちください。');
    setEmail(''); setSubject(''); setBody('');
    load();
    track('support:ticket_created');
  }

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-6" data-page="support">
      <h1 className="text-lg font-semibold">ヘルプセンター</h1>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">よくある質問</div>
        <ul className="divide-y">
          {faq.map(x=>(
            <li key={x.id} className="py-2">
              <div className="font-medium">{x.q}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{x.a}</div>
            </li>
          ))}
          {faq.length===0 && <li className="text-sm text-gray-600 dark:text-gray-400">準備中です。</li>}
        </ul>
      </section>

      <section className="dark:dark-card-default rounded border p-4 space-y-3">
        <div className="text-sm font-medium">お問い合わせ</div>
        <div className="grid md:grid-cols-2 gap-3">
          <label className="text-sm">メール
            <input className="mt-1 w-full rounded border px-2 py-1" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label className="text-sm">件名
            <input className="mt-1 w-full rounded border px-2 py-1" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="例：支払いについて" />
          </label>
        </div>
        <label className="text-sm block">内容
          <textarea className="mt-1 w-full rounded border px-2 py-2 h-32" value={body} onChange={e=>setBody(e.target.value)} placeholder="できるだけ詳しくご記入ください" />
        </label>
        <div className="flex items-center gap-2">
          <button className="rounded bg-indigo-600 text-white px-4 py-2 text-sm disabled:opacity-50" onClick={submit} disabled={busy || !email || !subject || !body} data-qa="btn-send-support">
            {busy ? '送信中…' : '送信'}
          </button>
          {msg && <span className="text-xs text-emerald-700">{msg}</span>}
        </div>
      </section>

      <section className="dark:dark-card-default rounded border p-4">
        <div className="text-sm font-medium mb-2">あなたの問い合わせ履歴</div>
        <table className="w-full text-sm">
          <thead className="text-gray-500"><tr><th className="text-left p-2">作成日時</th><th className="text-left p-2">件名</th><th className="text-right p-2">状態</th></tr></thead>
        <tbody>
          {tickets.map(t=>(
            <tr key={t.id} className="border-t">
              <td className="p-2">{new Date(t.createdAt).toLocaleString('ja-JP')}</td>
              <td className="p-2">{t.subject}</td>
              <td className="p-2 text-right">{t.status}</td>
            </tr>
          ))}
          {tickets.length===0 && <tr><td className="p-2 text-sm text-gray-600 dark:text-gray-400" colSpan={3}>まだ問い合わせはありません</td></tr>}
        </tbody>
        </table>
      </section>
    </main>
  );
}
