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
      <h1 className="text-xl font-semibold">CSV荳諡ｬ逋ｻ骭ｲ</h1>
      <section className="rounded border p-4 space-y-3">
        <div className="text-sm">
          <div className="font-medium mb-1">繝｢繝ｼ繝蛾∈謚・/div>
          <label className="flex items-center gap-2">
            <input type="radio" checked={mode === 'skip'} onChange={() => setMode('skip')} />
            <span>skip・域里蟄倥・辟｡隕厄ｼ・/span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={mode === 'upsert'} onChange={() => setMode('upsert')} />
            <span>upsert・域里蟄倥・荳頑嶌縺搾ｼ・/span>
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">CSV繝輔ぃ繧､繝ｫ</label>
          <input
            type="file"
            accept=".csv,text/csv"
            className="block w-full text-sm border rounded px-2 py-1"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>
        <button
          className="rounded bg-primary text-white px-4 py-2 disabled:opacity-50"
          onClick={upload}
          disabled={busy || !file}
        >
          {busy ? '繧｢繝・・繝ｭ繝ｼ繝我ｸｭ...' : '繧｢繝・・繝ｭ繝ｼ繝・}
        </button>
      </section>

      {result && (
        <section className="rounded border p-4 space-y-2">
          <div className="font-medium">邨先棡</div>
          {result.error ? (
            <div className="text-red-600 text-sm">{result.error}: {result.message || ''}</div>
          ) : (
            <div className="text-sm space-y-1">
              <div>蜈ｨ陦梧焚: {result.summary?.total}</div>
              <div>譁ｰ隕丈ｽ懈・: {result.summary?.created}</div>
              <div>譖ｴ譁ｰ: {result.summary?.updated}</div>
              <div>繧ｹ繧ｭ繝・・: {result.summary?.skipped}</div>
              <div>驥崎､・､懷・: {result.summary?.duplicated}</div>
              <div>繧ｨ繝ｩ繝ｼ: {result.summary?.errors}</div>
              {result.dupSamples && result.dupSamples.length > 0 && (
                <div className="mt-2 text-xs text-gray-600">
                  <div className="font-medium">驥崎､・し繝ｳ繝励Ν・域怙螟ｧ5莉ｶ・・</div>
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
                  <div className="font-medium">繧ｨ繝ｩ繝ｼ隧ｳ邏ｰ・域怙螟ｧ5莉ｶ・・</div>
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
        <div className="font-medium text-sm">CSV繝輔か繝ｼ繝槭ャ繝・/div>
        <div>蠢・亥・: subject_key, stem, choiceA, choiceB, choiceC, choiceD, correct</div>
        <div>莉ｻ諢丞・: explanation, tags・医ヱ繧､繝怜玄蛻・ｊ・・ difficulty, qualification_code</div>
        <div>驥崎､・・蝠城｡梧枚縺ｮchecksum・・HA256・峨〒蛻､螳壹＠縺ｾ縺吶・/div>
      </section>
    </main>
  );
}

