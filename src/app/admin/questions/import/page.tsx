'use client';
import { useRef, useState } from 'react';

type ImportResult = {
  ok?: boolean;
  rows?: number;
  mode?: string;
  created?: string[];
  updated?: string[];
  skipped?: string[];
  errors?: Array<{row: number; slug?: string; message: string}>;
  error?: string;
};

export default function ImportPage(){
  const [csvName, setCsvName] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string>('');
  const [result, setResult] = useState<ImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function setMsg(s:string){ setLog((p)=> (p ? p + '\n' : '') + s); }

  async function send(mode:'validate'|'import'){
    const file = fileRef.current?.files?.[0];
    if (!file){ alert('CSV繝輔ぃ繧､繝ｫ繧帝∈謚槭＠縺ｦ縺上□縺輔＞'); return; }
    setBusy(true); setLog(''); setResult(null);

    const fd = new FormData();
    fd.append('file', file);

    const res = await fetch(`/api/admin/questions/import?mode=${mode}&upsert=1`, { method:'POST', body: fd });
    const j = await res.json().catch(()=>({}));
    setBusy(false);
    setResult(j);

    if (!res.ok || j?.error){
      setMsg('繧ｨ繝ｩ繝ｼ: ' + (j?.error || res.status));
      return;
    }
    if (mode === 'validate'){
      setMsg(`OK: ${j.rows} 陦・讀懆ｨｼ繧ｯ繝ｪ繧｢`);
    } else {
      setMsg(`繧､繝ｳ繝昴・繝亥ｮ御ｺ・ 霑ｽ蜉 ${j.created?.length||0} / 譖ｴ譁ｰ ${j.updated?.length||0} / 繧ｹ繧ｭ繝・・ ${j.skipped?.length||0}`);
    }
  }

  return (
    <main data-qa="import-page" className="mx-auto max-w-screen-lg p-6 space-y-4">
      <h1 className="text-lg font-semibold">蝠城｡靴SV繧､繝ｳ繝昴・繝・/h1>
      <div className="rounded border p-4 space-y-3">
        <div className="text-sm text-gray-600">
          繝倥ャ繝・・code>slug,subjectKey,stem,explanation,difficulty,tags,choiceA,choiceB,choiceC,choiceD,correct</code>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="ml-2 rounded border px-2 py-1 text-xs" href="/api/admin/questions/import/template">繝・Φ繝励ΞDL</a>
        </div>
        <input
          ref={fileRef} type="file" accept=".csv,text/csv"
          onChange={(e)=> setCsvName(e.target.files?.[0]?.name || '')}
        />
        {csvName && <div className="text-xs text-gray-500">驕ｸ謚・ {csvName}</div>}
        <div className="flex gap-2">
          <button className="rounded border px-3 py-2 text-sm" disabled={busy} onClick={()=>send('validate')} data-qa="btn-validate">
            {busy ? '蜃ｦ逅・ｸｭ窶ｦ' : '讀懆ｨｼ・医ラ繝ｩ繧､繝ｩ繝ｳ・・}
          </button>
          <button className="rounded bg-primary text-white px-3 py-2 text-sm disabled:opacity-50" disabled={busy} onClick={()=>send('import')} data-qa="btn-import">
            {busy ? '蜃ｦ逅・ｸｭ窶ｦ' : '繧､繝ｳ繝昴・繝亥ｮ溯｡鯉ｼ・psert・・}
          </button>
        </div>
        <pre className="rounded bg-gray-50 p-3 text-xs whitespace-pre-wrap min-h-[80px]" data-qa="import-log">{log}</pre>

        {result?.errors && result.errors.length>0 && (
          <div className="rounded border border-red-200 bg-red-50 p-3">
            <div className="font-medium text-red-700">繧ｨ繝ｩ繝ｼ荳隕ｧ・・result.errors.length}莉ｶ・・/div>
            <ul className="mt-2 text-xs">
              {result.errors.map((e, idx:number)=>(
                <li key={idx} className="mb-1">陦・{e.row}: {e.slug ? `[${e.slug}] ` : ''}{e.message}</li>
              ))}
            </ul>
          </div>
        )}
        {result?.created && result.updated && result.skipped && (
          <div className="text-xs text-gray-600">
            菴懈・: {result.created.length} 莉ｶ / 譖ｴ譁ｰ: {result.updated.length} 莉ｶ / 繧ｹ繧ｭ繝・・: {result.skipped.length} 莉ｶ
          </div>
        )}
      </div>
    </main>
  );
}

