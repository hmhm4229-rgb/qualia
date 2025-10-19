'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChoiceInput, QuestionInput } from '@/lib/question-types';

type ListItem = { id:string; slug:string; subjectKey:string; stem:string; tags:string[]; difficulty:number; updatedAt:string };

function DetailModal({ id, onClose, onSaved }: { id: string; onClose: () => void; onSaved: (patch: { id: string; difficulty: number; tags: string[]; subjectKey?: string }) => void }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slug, setSlug] = useState('');
  const [subjectKey, setSubjectKey] = useState<'law' | 'physchem' | 'property_fire'>('law');
  const [difficulty, setDifficulty] = useState<number>(2);
  const [tags, setTags] = useState<string>('');
  const [choices, setChoices] = useState<{ label: string; text: string; isCorrect: boolean }[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const j = await fetch(`/api/admin/questions/${id}`).then(r => r.json());
      setLoading(false);
      if (j?.error) { onClose(); return; }
      setSlug(j.slug);
      setSubjectKey(j.subjectKey);
      setDifficulty(j.difficulty || 2);
      setTags(Array.isArray(j.tags) ? j.tags.join(',') : '');
      setChoices(j.choices || []);
    })();
  }, [id, onClose]);

  async function save() {
    setSaving(true);
    const res = await fetch(`/api/admin/questions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ difficulty, tags, subjectKey })
    });
    setSaving(false);
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j?.error) { alert('保存に失敗しました'); return; }
    onSaved({ id, difficulty: j.difficulty ?? difficulty, tags: (j.tags ?? tags.split(',')), subjectKey: j.subjectKey ?? subjectKey });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" data-qa="q-modal">
      <div className="absolute inset-0 bg-background/80" onClick={onClose} />
      <div className="relative w-full max-w-2xl rounded-2xl bg-card p-5 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold">問題の詳細</div>
          <button onClick={onClose} className="text-sm text-muted-foreground">×</button>
        </div>
        {loading ? <div className="text-sm text-muted-foreground">読込中…</div> : (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground">slug: {slug}</div>

            <label className="block text-sm">
              科目
              <select className="mt-1 w-full rounded border px-2 py-1"
                value={subjectKey || ''} onChange={e => setSubjectKey(e.target.value as 'law' | 'physchem' | 'property_fire')} data-qa="f-subject">
                <option value="law">法令</option>
                <option value="physchem">物理・化学</option>
                <option value="property_fire">性質・消火</option>
              </select>
            </label>

            <label className="block text-sm">
              難易度（1-5）
              <select className="mt-1 w-full rounded border px-2 py-1"
                value={difficulty} onChange={e => setDifficulty(Number(e.target.value))} data-qa="f-difficulty">
                <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option><option value={5}>5</option>
              </select>
            </label>

            <label className="block text-sm">
              タグ（カンマ区切り）
              <input className="mt-1 w-full rounded border px-2 py-1" value={tags} onChange={e => setTags(e.target.value)} placeholder="法令, 定義" data-qa="f-tags" />
            </label>

            <div className="text-sm">
              選択肢（閲覧のみ）
              <ul className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                {choices.map(c => (
                  <li key={c.label} className={`rounded border px-2 py-1 ${c.isCorrect ? 'border-emerald-400' : ''}`}>
                    <b>{c.label}.</b> {c.text} {c.isCorrect && <span className="text-emerald-600 text-xs">(正解)</span>}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button className="rounded border px-3 py-2 text-sm" onClick={onClose}>閉じる</button>
              <button className="rounded bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-50"
                onClick={save} disabled={saving} data-qa="btn-save">
                {saving ? '保存中…' : '保存'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const EMPTY: QuestionInput = {
  slug:'', subjectKey:'law', stem:'', explanation:'', difficulty:2, tags:[],
  choices: [
    { label:'A', text:'', isCorrect:false },
    { label:'B', text:'', isCorrect:false },
    { label:'C', text:'', isCorrect:false },
    { label:'D', text:'', isCorrect:false },
  ]
};

export default function EditorPage(){
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');
  const [list, setList] = useState<ListItem[]>([]);
  const [form, setForm] = useState<QuestionInput>({...EMPTY});
  const [editingId, setEditingId] = useState<string| null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(30);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const loadList = useCallback(async (opts?: { append?: boolean; toPage?: number }) => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (subject) p.set('subject', subject);
    p.set('page', String(opts?.toPage ?? page));
    p.set('pageSize', String(pageSize));
    const j = await fetch('/api/admin/questions?'+p.toString()).then(r=>r.json()).catch(()=>({items:[], total:0, page:1, pageSize}));
    setTotal(j.total || 0);
    setPage(j.page || 1);
    setPageSize(j.pageSize || pageSize);
    setList(prev => (opts?.append ? [...prev, ...(j.items||[])] : (j.items||[])));
    setLoading(false);
  }, [q, subject, page, pageSize]);

  async function loadTags(){
    const j = await fetch('/api/admin/tags').then(r=>r.json()).catch(()=>({items:[]}));
    setTags((j.items||[]).map((x:{tag:string})=>x.tag));
  }
  useEffect(()=>{
    loadList({ toPage: 1 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, subject, pageSize]);
  useEffect(()=>{ loadTags(); }, []);

  function pickRow(r: ListItem){
    setEditingId(r.id);
    fetch(`/api/admin/questions/${r.id}`).then(r=>r.json()).then((d)=>{
      setForm({
        slug: d.slug, subjectKey: d.subjectKey,
        stem: d.stem, explanation: d.explanation || '', difficulty: d.difficulty || 2, tags: d.tags || [],
        choices: d.choices
      });
    });
  }

  function updateChoice(label: ChoiceInput['label'], patch: Partial<ChoiceInput>) {
    setForm(prev => ({ ...prev, choices: prev.choices.map(c => c.label===label ? { ...c, ...patch } : c) }));
  }

  async function save(){
    setBusy(true); setMsg('');
    const payload = { ...form, difficulty: Number(form.difficulty||2) };
    const res = await fetch('/api/admin/questions', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    const j = await res.json().catch(()=> ({}));
    setBusy(false);
    if (!res.ok || !j?.ok) { setMsg('保存に失敗しました'); return; }
    setMsg(j.created ? '作成しました' : '更新しました');
    setEditingId(j.id || editingId);
    await loadList();
  }

  async function remove(){
    if (!editingId) return;
    if (!confirm('この問題を削除します。よろしいですか？')) return;
    const r = await fetch(`/api/admin/questions/${editingId}`, { method:'DELETE' });
    if (r.ok) { setMsg('削除しました'); setForm({...EMPTY}); setEditingId(null); loadList(); }
  }

  function addTag(t:string){
    t = t.trim(); if (!t) return;
    setForm(prev => ({ ...prev, tags: Array.from(new Set([...(prev.tags||[]), t])) }));
  }
  function removeTag(t:string){
    setForm(prev => ({ ...prev, tags: (prev.tags||[]).filter(x => x!==t) }));
  }
  const valid = useMemo(()=>{
    const oneCorrect = (form.choices||[]).filter(c=>c.isCorrect).length===1;
    return !!form.slug && !!form.stem && oneCorrect;
  },[form]);

  function newForm(){
    setEditingId(null);
    setForm({...EMPTY});
    setMsg('');
  }

  function onSaved(patch: { id: string; difficulty: number; tags: string[]; subjectKey?: string }) {
    setList(prev => prev.map(r => r.id === patch.id ? { ...r, difficulty: patch.difficulty, tags: patch.tags, subjectKey: patch.subjectKey || r.subjectKey } : r));
  }

  return (
    <>
      <main data-page="admin-q-editor" className="mx-auto max-w-screen-2xl p-6 grid md:grid-cols-2 gap-6">
        <section className="space-y-2">
        <h1 className="text-lg font-semibold">問題エディタ</h1>
        <div className="flex flex-wrap items-end gap-2">
          <input className="rounded border px-2 py-1 text-sm" placeholder="検索（slug/本文/タグ）" value={q} onChange={e=>setQ(e.target.value)} data-qa="q-search" />
          <select className="rounded border px-2 py-1 text-sm" value={subject} onChange={e=>setSubject(e.target.value)} data-qa="q-subject">
            <option value="">全科目</option>
            <option value="law">法令</option>
            <option value="physchem">物理・化学</option>
            <option value="property_fire">性質・消火</option>
          </select>
          <label className="text-xs text-muted-foreground">件数
            <select className="ml-1 rounded border px-2 py-1 text-sm" value={pageSize} onChange={e=>setPageSize(Number(e.target.value))} data-qa="sel-pagesize">
              <option value="20">20</option>
              <option value="30">30</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </label>
          <div className="text-xs text-muted-foreground">合計 <span className="tabular-nums">{total}</span> 件</div>
          <button className="ml-auto rounded border px-3 py-1 text-sm" onClick={newForm} data-qa="btn-new">新規</button>
        </div>
        <div className="rounded border overflow-auto max-h-[60vh]">
          <table className="w-full text-sm">
            <thead className="bg-secondary">
              <tr><th className="text-left p-2">slug</th><th className="text-left p-2">科目</th><th className="text-left p-2">本文</th><th className="p-2">更新</th><th className="p-2"></th></tr>
            </thead>
            <tbody>
              {list.map(r=>(
                <tr key={r.id} className="border-t hover:bg-secondary" data-qa={`row-${r.slug}`}>
                  <td className="p-2 font-mono cursor-pointer" onClick={()=>pickRow(r)}>{r.slug}</td>
                  <td className="p-2 cursor-pointer" onClick={()=>pickRow(r)}>{r.subjectKey}</td>
                  <td className="p-2 truncate cursor-pointer" onClick={()=>pickRow(r)}>{r.stem}</td>
                  <td className="p-2 text-xs text-muted-foreground cursor-pointer" onClick={()=>pickRow(r)}>{new Date(r.updatedAt).toLocaleString('ja-JP')}</td>
                  <td className="p-2 text-right">
                    <button className="rounded border px-2 py-1 text-xs hover:bg-muted" onClick={(e)=>{ e.stopPropagation(); setDetailId(r.id); }} data-qa="btn-detail">詳細</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-2 justify-end mt-2">
          <button className="rounded border px-2 py-1 text-sm disabled:opacity-50" disabled={page<=1 || loading} onClick={()=>loadList({ toPage: page-1 })} data-qa="pager-prev">前へ</button>
          <div className="text-xs">Page <span className="tabular-nums">{page}</span></div>
          <button className="rounded border px-2 py-1 text-sm disabled:opacity-50" disabled={(page*pageSize)>=total || loading} onClick={()=>loadList({ toPage: page+1 })} data-qa="pager-next">次へ</button>
          <button className="ml-4 rounded bg-primary text-primary-foreground px-3 py-1 text-sm disabled:opacity-50" disabled={(page*pageSize)>=total || loading} onClick={()=>{
            const next = page + 1; setPage(next); loadList({ append:true, toPage: next });
          }} data-qa="btn-load-more">もっと読む</button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="rounded border p-4 space-y-3">
          <div className="flex items-center gap-2">
            <div className="text-sm text-muted-foreground">{editingId ? '編集' : '新規作成'}</div>
            <button className="ml-auto rounded border px-2 py-1 text-xs" onClick={()=>setShowPreview(v=>!v)} data-qa="btn-preview">{showPreview?'編集に戻る':'プレビュー'}</button>
            {editingId && <button className="rounded border px-2 py-1 text-xs" onClick={remove} data-qa="btn-delete">削除</button>}
          </div>

          {!showPreview ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs text-muted-foreground">slug
                  <input className="mt-1 w-full rounded border px-2 py-1 text-sm font-mono" value={form.slug} onChange={e=>setForm({...form, slug:e.target.value})} data-qa="in-slug" />
                </label>
                <label className="text-xs text-muted-foreground">科目
                  <select className="mt-1 w-full rounded border px-2 py-1 text-sm" value={form.subjectKey} onChange={e=>setForm({...form, subjectKey: e.target.value as 'law'|'physchem'|'property_fire'})} data-qa="in-subject">
                    <option value="law">法令</option>
                    <option value="physchem">物理・化学</option>
                    <option value="property_fire">性質・消火</option>
                  </select>
                </label>
              </div>

              <label className="text-xs text-muted-foreground block">本文
                <textarea className="mt-1 w-full rounded border p-2 text-sm h-28" value={form.stem} onChange={e=>setForm({...form, stem:e.target.value})} data-qa="in-stem" />
              </label>

              <label className="text-xs text-muted-foreground block">解説
                <textarea className="mt-1 w-full rounded border p-2 text-sm h-24" value={form.explanation} onChange={e=>setForm({...form, explanation:e.target.value})} data-qa="in-expl" />
              </label>

              <div className="flex gap-3 items-center">
                <label className="text-xs text-muted-foreground">難易度
                  <input type="number" min={1} max={5} className="ml-1 w-16 rounded border px-2 py-1 text-sm" value={form.difficulty||2} onChange={e=>setForm({...form, difficulty:Number(e.target.value)})} data-qa="in-diff"/>
                </label>
                <div className="text-xs text-muted-foreground">タグ</div>
                <div className="flex flex-wrap gap-1">
                  {(form.tags||[]).map(t=>(
                    <span key={t} className="inline-flex items-center gap-1 rounded-full bg-muted border px-2 py-0.5 text-xs">
                      {t}<button onClick={()=>removeTag(t)} aria-label="remove">×</button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {tags.slice(0,24).map(t=>(
                  <button key={t} className="rounded border px-2 py-0.5 text-xs" onClick={()=>addTag(t)}>{t}</button>
                ))}
                <input className="rounded border px-2 py-0.5 text-xs" placeholder="タグ追加…" onKeyDown={(e)=>{ if(e.key==='Enter'){ addTag((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value=''; }}} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {form.choices.map(ch => (
                  <div key={ch.label} className="rounded border p-2">
                    <div className="text-xs font-medium mb-1">{ch.label}</div>
                    <textarea className="w-full rounded border p-1 text-sm h-16" value={ch.text} onChange={e=>updateChoice(ch.label,{ text:e.target.value })} data-qa={`in-${ch.label}`} />
                    <label className="mt-1 inline-flex items-center gap-1 text-xs">
                      <input type="radio" name="correct" checked={!!ch.isCorrect} onChange={()=> setForm(prev => ({ ...prev, choices: prev.choices.map(c=> ({...c, isCorrect: c.label===ch.label})) }))} />
                      正解
                    </label>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button className="rounded bg-primary text-primary-foreground px-4 py-2 disabled:opacity-50" onClick={save} disabled={!valid || busy} data-qa="btn-save">{busy?'保存中…':'保存'}</button>
                {msg && <span className="text-sm text-muted-foreground" data-qa="save-msg">{msg}</span>}
                {!valid && <span className="text-xs text-red-600">slug/本文/正解1つ は必須です</span>}
              </div>
            </div>
          ) : (
            <div className="space-y-2" data-qa="preview">
              <div className="text-sm text-muted-foreground">プレビュー</div>
              <div className="rounded border p-4">
                <div className="text-xs text-muted-foreground mb-1">[{form.subjectKey}] slug: {form.slug} / 難易度{form.difficulty||2}</div>
                <div className="mb-3">{form.stem || <span className="text-muted-foreground">（本文なし）</span>}</div>
                <ul className="space-y-2">
                  {form.choices.map(c=>(
                    <li key={c.label} className={`rounded border p-2 ${c.isCorrect?'border-green-300 bg-green-50':''}`}>
                      <b>{c.label}.</b> {c.text||<span className="text-muted-foreground">（空）</span>}
                      {c.isCorrect && <span className="ml-2 text-xs text-green-700">正解</span>}
                    </li>
                  ))}
                </ul>
                {form.explanation && <div className="mt-3 text-sm text-foreground"><b>解説：</b>{form.explanation}</div>}
                {(form.tags||[]).length>0 && (
                  <div className="mt-2 text-xs text-muted-foreground">タグ： {form.tags?.join(', ')}</div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
    {detailId && <DetailModal id={detailId} onClose={() => setDetailId(null)} onSaved={onSaved} />}
    </>
  );
}

