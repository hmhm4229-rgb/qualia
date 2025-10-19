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
    if (!file){ alert('CSVファイルを選択してください'); return; }
    setBusy(true); setLog(''); setResult(null);

    const fd = new FormData();
    fd.append('file', file);

    const res = await fetch(`/api/admin/questions/import?mode=${mode}&upsert=1`, { method:'POST', body: fd });
    const j = await res.json().catch(()=>({}));
    setBusy(false);
    setResult(j);

    if (!res.ok || j?.error){
      setMsg('エラー: ' + (j?.error || res.status));
      return;
    }
    if (mode === 'validate'){
      setMsg(`OK: ${j.rows} 衁E検証クリア`);
    } else {
      setMsg(`インポ�Eト完亁E 追加 ${j.created?.length||0} / 更新 ${j.updated?.length||0} / スキチE�E ${j.skipped?.length||0}`);
    }
  }

  return (
    <main data-qa="import-page" className="mx-auto max-w-screen-lg p-6 space-y-4">
      <h1 className="text-lg font-semibold">問題CSVインポ�EチE/h1>
      <div className="rounded border p-4 space-y-3">
        <div className="text-sm text-muted-foreground">
          ヘッダ�E�Ecode>slug,subjectKey,stem,explanation,difficulty,tags,choiceA,choiceB,choiceC,choiceD,correct</code>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="ml-2 rounded border px-2 py-1 text-xs" href="/api/admin/questions/import/template">チE��プレDL</a>
        </div>
        <input
          ref={fileRef} type="file" accept=".csv,text/csv"
          onChange={(e)=> setCsvName(e.target.files?.[0]?.name || '')}
        />
        {csvName && <div className="text-xs text-muted-foreground">選抁E {csvName}</div>}
        <div className="flex gap-2">
          <button className="rounded border px-3 py-2 text-sm" disabled={busy} onClick={()=>send('validate')} data-qa="btn-validate">
            {busy ? '処琁E��…' : '検証�E�ドライラン�E�E}
          </button>
          <button className="rounded bg-primary text-primary-foreground px-3 py-2 text-sm disabled:opacity-50" disabled={busy} onClick={()=>send('import')} data-qa="btn-import">
            {busy ? '処琁E��…' : 'インポ�Eト実行！Epsert�E�E}
          </button>
        </div>
        <pre className="rounded bg-secondary p-3 text-xs whitespace-pre-wrap min-h-[80px]" data-qa="import-log">{log}</pre>

        {result?.errors && result.errors.length>0 && (
          <div className="rounded border border-red-200 bg-red-50 p-3">
            <div className="font-medium text-red-700">エラー一覧�E�Eresult.errors.length}件�E�E/div>
            <ul className="mt-2 text-xs">
              {result.errors.map((e, idx:number)=>(
                <li key={idx} className="mb-1">衁E{e.row}: {e.slug ? `[${e.slug}] ` : ''}{e.message}</li>
              ))}
            </ul>
          </div>
        )}
        {result?.created && result.updated && result.skipped && (
          <div className="text-xs text-muted-foreground">
            作�E: {result.created.length} 件 / 更新: {result.updated.length} 件 / スキチE�E: {result.skipped.length} 件
          </div>
        )}
      </div>
    </main>
  );
}

