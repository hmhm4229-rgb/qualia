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
    // 荳ｦ縺ｳ逶ｴ縺励〒 sortIndex 繧貞・莉倅ｸ趣ｼ・0蛻ｻ縺ｿ・・    setItems(j.map((x,idx)=> ({ ...x, sortIndex: 10*(idx+1) })));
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
      <h1 className="text-lg font-semibold">繧ｿ繧ｰ霎樊嶌縺ｨ荳ｦ縺ｳ鬆・/h1>
      <div className="flex flex-wrap gap-2">
        <select className="rounded border px-2 py-1" value={subject} onChange={e=>setSubject(e.target.value as SubjectKey)} data-qa="sel-subject">
          <option value="law">豕穂ｻ､</option>
          <option value="physchem">迚ｩ逅・・蛹門ｭｦ</option>
          <option value="property_fire">諤ｧ雉ｪ繝ｻ豸育↓</option>
        </select>
        <button onClick={save} disabled={saving} className="rounded bg-primary text-white px-4 py-2 text-sm min-h-[44px]" data-qa="btn-save">
          菫晏ｭ倥☆繧・        </button>
      </div>

      <div className="rounded border">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-2 text-left">陦ｨ遉ｺ蜷・/th>
              <th className="p-2 text-left">蜈・ち繧ｰ</th>
              <th className="p-2 text-center">髱櫁｡ｨ遉ｺ</th>
              <th className="p-2 text-right">鬆・ｺ・/th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx)=>(
              <tr key={it.canonicalTag} className="border-t">
                <td className="p-2">
                  <input className="w-full rounded border px-2 py-1" value={it.displayName} onChange={e=>setName(idx, e.target.value)} />
                </td>
                <td className="p-2 text-xs text-gray-600">{it.canonicalTag}</td>
                <td className="p-2 text-center">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={it.hidden} onChange={()=>toggle(idx)} />
                    <span className="text-xs">{it.hidden ? '髱櫁｡ｨ遉ｺ' : '陦ｨ遉ｺ'}</span>
                  </label>
                </td>
                <td className="p-2 text-right space-x-1">
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>move(idx,-1)}>竊・/button>
                  <button className="rounded border px-2 py-1 text-xs" onClick={()=>move(idx, 1)}>竊・/button>
                </td>
              </tr>
            ))}
            {items.length===0 && <tr><td className="p-3 text-sm text-gray-600" colSpan={4}>繧ｿ繧ｰ縺瑚ｦ九▽縺九ｊ縺ｾ縺帙ｓ</td></tr>}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-500">窶ｻ 菫晏ｭ倥☆繧九→ Dashboard / Coverage / Drill 縺ｮ繧ｿ繧ｰ陦ｨ遉ｺ縺ｫ蜿肴丐縺輔ｌ縺ｾ縺吶・/p>
    </main>
  );
}

