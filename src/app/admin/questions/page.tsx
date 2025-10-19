'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

type Row = { id:string; slug:string; stem:string; subjectKey:string };

export default function AdminQuestionsPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');

  const load = useCallback(async () => {
    const u = new URL('/api/admin/questions', location.origin);
    if (q) u.searchParams.set('q', q);
    if (subject) u.searchParams.set('subject', subject);
    const r = await fetch(u).then(r=>r.json()).catch(()=>({items:[]}));
    setItems(r.items || []);
  }, [q, subject]);

  useEffect(() => { load(); }, [load]);

  return (
    <main data-page="admin-questions" className="mx-auto max-w-screen-lg p-6 space-y-4">
      <h1 className="text-xl font-semibold">蝠城｡後お繝・ぅ繧ｿ</h1>
      <div className="flex gap-2">
        <input className="border rounded px-3 py-2 w-64" placeholder="讀懃ｴ｢" value={q} onChange={e=>setQ(e.target.value)} />
        <select className="border rounded px-2" value={subject} onChange={e=>setSubject(e.target.value)}>
          <option value="">蜈ｨ遘醍岼</option>
          <option value="law">豕穂ｻ､</option>
          <option value="physchem">迚ｩ逅・・蛹門ｭｦ</option>
          <option value="property_fire">諤ｧ雉ｪ繝ｻ豸育↓</option>
        </select>
        <button className="border rounded px-3 py-2" onClick={load} data-qa="admin-search">讀懃ｴ｢</button>
        <Link href="/admin/questions/new" className="ml-auto rounded bg-primary text-white px-3 py-2" data-qa="admin-new">譁ｰ隕丈ｽ懈・</Link>
        <Link href="/admin/questions/import" className="rounded border px-3 py-2" data-qa="admin-import">CSV繧､繝ｳ繝昴・繝・/Link>
      </div>
      <div className="space-y-2" data-qa="admin-list">
        {items.map(it => (
          <Link key={it.id} href={`/admin/questions/${it.id}`} data-qa="admin-item" className="block rounded border p-3 hover:bg-gray-50">
            <div className="text-sm tabular-nums">{it.slug} / {it.subjectKey}</div>
            <div className="text-sm">{it.stem}</div>
          </Link>
        ))}
        {items.length === 0 && <div className="text-sm text-gray-500">繝・・繧ｿ縺ｪ縺・/div>}
      </div>
    </main>
  );
}

