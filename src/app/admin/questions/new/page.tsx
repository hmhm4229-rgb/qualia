'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export const dynamic = 'force-dynamic';

export default function NewQuestionPage() {
  const router = useRouter();
  const [subjectKey, setSubjectKey] = useState('law');
  const [slug, setSlug] = useState('');
  const [stem, setStem] = useState('');
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState(1);
  const [tagsText, setTagsText] = useState('');
  const [choices, setChoices] = useState([
    { label:'A', text:'', isCorrect:false },
    { label:'B', text:'', isCorrect:false },
    { label:'C', text:'', isCorrect:false },
    { label:'D', text:'', isCorrect:false },
  ]);
  function markCorrect(label: string) {
    setChoices(cs => cs.map(c => ({ ...c, isCorrect: c.label === label })));
  }
  async function save() {
    const tags = tagsText.split(/[|、E\s]+/).map(s=>s.trim()).filter(Boolean);
    const r = await fetch('/api/admin/questions', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ subjectKey, slug, stem, explanation, difficulty, choices, tags })
    });
    if (r.ok) router.push('/admin/questions');
    else alert('保存失敁E);
  }
  return (
    <main data-page="admin-new" className="mx-auto max-w-screen-md p-6 space-y-3">
      <h1 className="text-xl font-semibold">新規作�E</h1>
      <div className="grid gap-2">
        <label>科目<select className="border rounded px-2 ml-2" value={subjectKey} onChange={e=>setSubjectKey(e.target.value)}>
          <option value="law">法令</option><option value="physchem">物琁E�E化学</option><option value="property_fire">性質・消火</option>
        </select></label>
        <label>スラグ<input className="border rounded px-2 ml-2 w-64" value={slug} onChange={e=>setSlug(e.target.value)} placeholder="law-002" /></label>
        <label>問題文<textarea className="border rounded px-2 py-1 w-full" rows={3} value={stem} onChange={e=>setStem(e.target.value)} /></label>
        <label>解説<textarea className="border rounded px-2 py-1 w-full" rows={2} value={explanation} onChange={e=>setExplanation(e.target.value)} /></label>
        <label>タグ�E�カンチEスペ�Eス区刁E���E�E          <input className="border rounded px-2 ml-2 w-full" value={tagsText} onChange={e=>setTagsText(e.target.value)} placeholder="燁E��, 危険等紁E 引火点" />
        </label>
        <label>難易度<input type="number" className="border rounded px-2 ml-2 w-24" value={difficulty} onChange={e=>setDifficulty(Number(e.target.value)||1)} /></label>
        <div className="border rounded p-2">
          <div className="font-medium">選択肢�E�Eつ正解�E�E/div>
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
          <button className="rounded border px-3 py-2" onClick={()=>history.back()}>戻めE/button>
          <button data-qa="admin-save" className="rounded bg-primary text-primary-foreground px-3 py-2" onClick={save}>保孁E/button>
        </div>
      </div>
    </main>
  );
}

