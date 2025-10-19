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
      <h1 className="text-xl font-semibold">問題エチE��タ</h1>
      <div className="flex gap-2">
        <input className="border rounded px-3 py-2 w-64" placeholder="検索" value={q} onChange={e=>setQ(e.target.value)} />
        <select className="border rounded px-2" value={subject} onChange={e=>setSubject(e.target.value)}>
          <option value="">全科目</option>
          <option value="law">法令</option>
          <option value="physchem">物琁E�E化学</option>
          <option value="property_fire">性質・消火</option>
        </select>
        <button className="border rounded px-3 py-2" onClick={load} data-qa="admin-search">検索</button>
        <Link href="/admin/questions/new" className="ml-auto rounded bg-primary text-primary-foreground px-3 py-2" data-qa="admin-new">新規作�E</Link>
        <Link href="/admin/questions/import" className="rounded border px-3 py-2" data-qa="admin-import">CSVインポ�EチE/Link>
      </div>
      <div className="space-y-2" data-qa="admin-list">
        {items.map(it => (
          <Link key={it.id} href={`/admin/questions/${it.id}`} data-qa="admin-item" className="block rounded border p-3 hover:bg-muted">
            <div className="text-sm tabular-nums">{it.slug} / {it.subjectKey}</div>
            <div className="text-sm">{it.stem}</div>
          </Link>
        ))}
        {items.length === 0 && <div className="text-sm text-muted-foreground">チE�EタなぁE/div>}
      </div>
    </main>
  );
}

