'use client';
import { useEffect, useState } from 'react';

type Row = { tag: string; count: number; by: Record<string, number> };

export default function TagsAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState<string>('');

  useEffect(() => {
    async function load() {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (subject) params.set('subject', subject);
      const j = await fetch('/api/admin/tags?' + params.toString()).then(r => r.json());
      setRows(j.items || []);
    }
    load();
  }, [q, subject]);

  async function reload() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (subject) params.set('subject', subject);
    const j = await fetch('/api/admin/tags?' + params.toString()).then(r => r.json());
    setRows(j.items || []);
  }

  async function renameTag(from: string) {
    const to = prompt(`「${from}」をどの名前に変更しますか？`, from);
    if (!to || to.trim() === from) return;
    await fetch('/api/admin/tags/rename', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject: subject || null })
    });
    await reload();
  }

  async function mergeTag(source: string) {
    const target = prompt(`「${source}」をどのタグに統合（吸収）しますか？ 既存/新規どちらでも可`, '');
    if (!target || target.trim() === source) return;
    await fetch('/api/admin/tags/merge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source, target, subject: subject || null })
    });
    await reload();
  }

  async function deleteTag(tag: string) {
    if (!confirm(`「${tag}」をすべての問題から削除します。よろしいですか？`)) return;
    await fetch('/api/admin/tags/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag, subject: subject || null })
    });
    await reload();
  }

  return (
    <main data-page="admin-tags" className="mx-auto max-w-screen-lg p-6 space-y-4">
      <h1 className="text-lg font-semibold">タグ管理</h1>

      <div className="flex flex-wrap gap-2 items-center">
        <input
          className="rounded border px-2 py-1 text-sm"
          placeholder="タグ検索"
          value={q}
          onChange={e => setQ(e.target.value)}
          data-qa="tag-search"
        />
        <select
          className="rounded border px-2 py-1 text-sm"
          value={subject}
          onChange={e => setSubject(e.target.value)}
          data-qa="tag-subject"
        >
          <option value="">全科目</option>
          <option value="law">法令</option>
          <option value="physchem">物理化学</option>
          <option value="property_fire">性質・消火</option>
        </select>
        <button className="rounded border px-3 py-1 text-sm" onClick={reload}>
          再読込
        </button>
      </div>

      {!rows.length ? (
        <div className="text-sm text-muted-foreground">タグがありません。</div>
      ) : (
        <div className="rounded border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary">
              <tr>
                <th className="text-left p-2">タグ</th>
                <th className="text-right p-2">件数</th>
                <th className="text-right p-2">科目内訳</th>
                <th className="p-2 w-56"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.tag} className="border-t">
                  <td className="p-2">{r.tag}</td>
                  <td className="p-2 text-right tabular-nums">{r.count}</td>
                  <td className="p-2 text-right text-xs text-muted-foreground">
                    {Object.entries(r.by).map(([k, v]) => (
                      <span key={k} className="ml-2">
                        {k}:{v}
                      </span>
                    ))}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      className="rounded border px-2 py-1 text-xs mr-2"
                      onClick={() => renameTag(r.tag)}
                      data-qa="btn-rename"
                    >
                      改名
                    </button>
                    <button
                      className="rounded border px-2 py-1 text-xs mr-2"
                      onClick={() => mergeTag(r.tag)}
                      data-qa="btn-merge"
                    >
                      統合
                    </button>
                    <button
                      className="rounded border px-2 py-1 text-xs"
                      onClick={() => deleteTag(r.tag)}
                      data-qa="btn-delete"
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
