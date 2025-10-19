'use client';
import { useState } from 'react';

type ImportResult = {
  ok?: boolean;
  error?: string;
  message?: string;
  summary?: {
    total: number;
    created: number;
    updated: number;
    skipped: number;
    duplicated: number;
    errors: number;
  };
  dupSamples?: Array<{ stem: string; existId: string }>;
  errors?: string[];
};

export default function AdminImportPage() {
  const [mode, setMode] = useState<'skip' | 'upsert'>('skip');
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file) return;
    setBusy(true);
    setResult(null);
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch(`/api/admin/import/csv?mode=${mode}`, { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({ error: 'parse_failed' }));
    setResult(j);
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-xl font-semibold">CSV一括登録</h1>
      <section className="rounded border p-4 space-y-3">
        <div className="text-sm">
          <div className="font-medium mb-1">モード選抁E/div>
          <label className="flex items-center gap-2">
            <input type="radio" checked={mode === 'skip'} onChange={() => setMode('skip')} />
            <span>skip�E�既存�E無視！E/span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={mode === 'upsert'} onChange={() => setMode('upsert')} />
            <span>upsert�E�既存�E上書き！E/span>
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">CSVファイル</label>
          <input
            type="file"
            accept=".csv,text/csv"
            className="block w-full text-sm border rounded px-2 py-1"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>
        <button
          className="rounded bg-primary text-primary-foreground px-4 py-2 disabled:opacity-50"
          onClick={upload}
          disabled={busy || !file}
        >
          {busy ? 'アチE�Eロード中...' : 'アチE�EローチE}
        </button>
      </section>

      {result && (
        <section className="rounded border p-4 space-y-2">
          <div className="font-medium">結果</div>
          {result.error ? (
            <div className="text-red-600 text-sm">{result.error}: {result.message || ''}</div>
          ) : (
            <div className="text-sm space-y-1">
              <div>全行数: {result.summary?.total}</div>
              <div>新規作�E: {result.summary?.created}</div>
              <div>更新: {result.summary?.updated}</div>
              <div>スキチE�E: {result.summary?.skipped}</div>
              <div>重褁E���E: {result.summary?.duplicated}</div>
              <div>エラー: {result.summary?.errors}</div>
              {result.dupSamples && result.dupSamples.length > 0 && (
                <div className="mt-2 text-xs text-gray-600">
                  <div className="font-medium">重褁E��ンプル�E�最大5件�E�E</div>
                  <ul className="list-disc list-inside">
                    {result.dupSamples.map((d, i) => (
                      <li key={i}>
                        {d.stem}... (ID: {d.existId})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.errors && result.errors.length > 0 && (
                <div className="mt-2 text-xs text-red-700">
                  <div className="font-medium">エラー詳細�E�最大5件�E�E</div>
                  <ul className="list-disc list-inside">
                    {result.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      <section className="rounded border p-4 space-y-2 text-xs text-gray-600">
        <div className="font-medium text-sm">CSVフォーマッチE/div>
        <div>忁E���E: subject_key, stem, choiceA, choiceB, choiceC, choiceD, correct</div>
        <div>任意�E: explanation, tags�E�パイプ区刁E���E�E difficulty, qualification_code</div>
        <div>重褁E�E問題文のchecksum�E�EHA256�E�で判定します、E/div>
      </section>
    </main>
  );
}

