'use client';
import { useEffect, useState } from 'react';

type Item = { canonicalTag:string; displayName:string; hidden:boolean; sortIndex:number };
type SubjectKey = 'law'|'physchem'|'property_fire';

export default function TagsPage(){
  const [subject, setSubject] = useState<SubjectKey>('law');
  const [items, setItems] = useState<Item[]>([]);
  const [saving, setSaving] = useState(false);

  async function load(s: SubjectKey){
    const j = await fetch(`/api/tags/dictionary?subject=${s}`).then(r=>r.json());
    setItems(j.items || []);
  }
  useEffect(()=>{ load(subject); }, [subject]);

  function move(i:number, dir:-1|1){
    const j = [...items];
    const k = i + dir; if (k<0 || k>=j.length) return;
    [j[i], j[k]] = [j[k], j[i]];
    // 並び直しで sortIndex を�E付与！E0刻み�E�E    setItems(j.map((x,idx)=> ({ ...x, sortIndex: 10*(idx+1) })));
  }
  function setName(i:number, v:string){ const j=[...items]; j[i]={...j[i], displayName:v}; setItems(j); }
  function toggle(i:number){ const j=[...items]; j[i]={...j[i], hidden: !j[i].hidden}; setItems(j); }

  async function save(){
    setSaving(true);
    await fetch('/api/tags/dictionary', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ subject, items }) });
    setSaving(false);
  }

  return (
    <main className="mx-auto max-w-screen-md p-6 space-y-4" data-page="settings-tags">
      <h1 className="text-lg font-semibold">タグ辞書と並び頁E/h1>
      <div className="flex flex-wrap gap-2">
        <select className="rounded border px-2 py-1" value={subject} onChange={e=>setSubject(e.target.value as SubjectKey)} data-qa="sel-subject">
          <option value="law">法令</option>
          <option value="physchem">物琁E�E化学</option>
          <option value="property_fire">性質・消火</option>
        </select>
        <button onClick={save} disabled={saving} className="rounded bg-primary text-primary-foreground px-4 py-2 text-sm min-h-[44px]" data-qa="btn-save">
          保存すめE        </button>
      </div>

      <div className="rounded border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-muted-foreground">
            <tr>
              <th className="p-2 text-left">表示吁E/th>
              <th className="p-2 text-left">允E��グ</th>
              <th className="p-2 text-center">非表示</th>
              <th className="p-2 text-right">頁E��E/th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx)=>(
              <tr key={it.canonicalTag} className="border-t">
                <td className="p-2">
                  <input className="w-full rounded border px-2 py-1" value={it.displayName} onChange={e=>setName(idx, e.target.value)} />
                </td>
                <td className="p-2 text-xs text-muted-foreground">{it.canonicalTag}</td>
                <td className="p-2 text-center">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={it.hidden} onChange={()=>toggle(idx)} />
                    <span className="text-xs">{it.hidden ? '非表示' : '表示'}</span>
                  </label>
                </td>
                <td className="p-2 text-right space-x-1">
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>move(idx,-1)}>ↁE/button>
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>move(idx, 1)}>ↁE/button>
                </td>
              </tr>
            ))}
            {items.length===0 && <tr><td className="p-3 text-sm text-muted-foreground" colSpan={4}>タグが見つかりません</td></tr>}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">※ 保存すると Dashboard / Coverage / Drill のタグ表示に反映されます、E/p>
    </main>
  );
}

