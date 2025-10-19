'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export const dynamic = 'force-dynamic';

type Choice = { id?:string; label:string; text:string; isCorrect:boolean };

export default function EditQuestionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stem, setStem] = useState(''); const [explanation, setExplanation] = useState(''); const [difficulty, setDifficulty] = useState(1);
  const [choices, setChoices] = useState<Choice[]>([]);

  useEffect(() => {
    (async () => {
      const r = await fetch(`/api/admin/questions/${params.id}`).then(r=>r.json());
      setStem(r.stem||''); setExplanation(r.explanation||''); setDifficulty(r.difficulty||1);
      setChoices((r.choices||[]).map((c: { id: string; label: string; text: string; isCorrect: boolean })=>({ id:c.id, label:c.label, text:c.text, isCorrect:c.isCorrect })));
      setLoading(false);
    })();
  }, [params.id]);

  function markCorrect(label: string) {
    setChoices(cs => cs.map(c => ({ ...c, isCorrect: c.label === label })));
  }

  async function save() {
    const r = await fetch(`/api/admin/questions/${params.id}`, {
      method:'PUT', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ stem, explanation, difficulty, choices })
    });
    if (r.ok) router.push('/admin/questions'); else alert('更新失敗');
  }

  async function remove() {
    if (!confirm('削除しますか？')) return;
    const r = await fetch(`/api/admin/questions/${params.id}`, { method:'DELETE' });
    if (r.ok) router.push('/admin/questions'); else alert('削除失敗');
  }

  if (loading) return <main className="p-6">読み込み中…</main>;
  return (
    <main data-page="admin-edit" className="mx-auto max-w-screen-md p-6 space-y-3">
      <h1 className="text-xl font-semibold">編集</h1>
      <label>問題文<textarea className="border rounded px-2 py-1 w-full" rows={3} value={stem} onChange={e=>setStem(e.target.value)} /></label>
      <label>解説<textarea className="border rounded px-2 py-1 w-full" rows={2} value={explanation} onChange={e=>setExplanation(e.target.value)} /></label>
      <label>難易度<input type="number" className="border rounded px-2 ml-2 w-24" value={difficulty} onChange={e=>setDifficulty(Number(e.target.value)||1)} /></label>

      <div className="border rounded p-2">
        <div className="font-medium">選択肢（1つ正解）</div>
        {choices.map((c,i) => (
          <div key={c.label} className="flex items-center gap-2 py-1">
            <input type="radio" name="correct" checked={c.isCorrect} onChange={()=>markCorrect(c.label)} />
            <span className="w-6">{c.label}.</span>
            <input className="flex-1 border rounded px-2 py-1" value={c.text}
                   onChange={e=>setChoices(prev => prev.map((p,idx)=> idx===i ? {...p, text:e.target.value} : p))} />
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button className="rounded border px-3 py-2" onClick={()=>history.back()}>戻る</button>
        <button data-qa="admin-update" className="rounded bg-primary text-primary-foreground px-3 py-2" onClick={save}>更新</button>
        <button data-qa="admin-delete" className="ml-auto rounded bg-red-600 text-primary-foreground px-3 py-2" onClick={remove}>削除</button>
      </div>
    </main>
  );
}
