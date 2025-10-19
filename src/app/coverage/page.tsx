'use client';
import { useEffect, useMemo, useState } from 'react';

type Row = {
  tag: string;
  totalQuestions: number;
  answeredUnique: number;
  coveragePct: number;
  answeredCount: number;
  correctCount: number;
  accuracyPct: number;
};

type DictItem = {
  canonicalTag: string;
  displayName: string;
  sortIndex: number;
  hidden: boolean;
};

function Bar({ pct, badThreshold = 40 }: { pct: number; badThreshold?: number }) {
  return (
    <div className="h-2.5 bg-[rgb(var(--border))] rounded-full">
      <div
        className={`h-2.5 rounded-full ${pct < badThreshold ? 'bg-[rgb(var(--danger))]' : 'bg-[rgb(var(--primary))]'}`}
        style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
      />
    </div>
  );
}

export default function CoveragePage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [qualification, setQualification] = useState('otsu4');
  const [subject, setSubject] = useState('');
  const [days, setDays] = useState(0);
  const [q, setQ] = useState('');
  const [dictItems, setDictItems] = useState<DictItem[]>([]);

  async function load() {
    setLoading(true);
    const p = new URLSearchParams();
    p.set('qualification', qualification);
    if (subject) p.set('subject', subject);
    if (days > 0) p.set('days', String(days));
    const j = await fetch('/api/coverage/tags?' + p.toString())
      .then((r) => r.json())
      .catch(() => ({ items: [] }));
    setRows(j.items || []);
    setLoading(false);
  }

  async function loadDict() {
    // 繧ｿ繧ｰ霎樊嶌繧貞叙蠕暦ｼ育ｧ醍岼縺梧欠螳壹＆繧後※縺・ｋ蝣ｴ蜷医・縺昴・遘醍岼縲√↑縺代ｌ縺ｰlaw・・    const subj = subject || 'law';
    const j = await fetch(`/api/tags/dictionary?subject=${subj}`)
      .then((r) => r.json())
      .catch(() => ({ items: [] }));
    setDictItems(j.items || []);
  }

  useEffect(() => {
    void load();
    void loadDict();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qualification, subject, days]);

  const enrichedRows = useMemo(() => {
    // 霎樊嶌繧剃ｽｿ縺｣縺ｦ displayName 繧剃ｻ倅ｸ弱＠縲”idden 繧帝勁螟悶＠縲√た繝ｼ繝・    const dictMap = new Map(dictItems.map((d) => [d.canonicalTag, d]));
    return rows
      .map((r) => {
        const d = dictMap.get(r.tag);
        return {
          ...r,
          displayName: d?.displayName || r.tag,
          sortIndex: d?.sortIndex ?? 9999,
          hidden: d?.hidden ?? false,
        };
      })
      .filter((r) => !r.hidden)
      .sort((a, b) => a.sortIndex - b.sortIndex || a.displayName.localeCompare(b.displayName, 'ja'));
  }, [rows, dictItems]);

  const filtered = useMemo(() => {
    const t = q.trim();
    if (!t) return enrichedRows;
    return enrichedRows.filter((r) =>
      r.tag.toLowerCase().includes(t.toLowerCase()) ||
      r.displayName.toLowerCase().includes(t.toLowerCase())
    );
  }, [enrichedRows, q]);

  return (
    <main className="mx-auto max-w-screen-lg p-6 space-y-4" data-page="coverage">
      <h1 className="text-lg font-semibold">繧ｿ繧ｰ蛻･ 蟄ｦ鄙偵き繝舌Ξ繝・ず</h1>

      <div className="dark:dark-card-default rounded border p-3 grid sm:grid-cols-4 gap-3 items-end">
        <label className="text-sm">
          雉・ｼ
          <select
            className="mt-1 w-full rounded border px-2 py-1"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
          >
            <option value="otsu4">荵・</option>
          </select>
        </label>
        <label className="text-sm">
          遘醍岼
          <select
            className="mt-1 w-full rounded border px-2 py-1"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="">縺吶∋縺ｦ</option>
            <option value="law">豕穂ｻ､</option>
            <option value="physchem">迚ｩ逅・喧蟄ｦ</option>
            <option value="property_fire">諤ｧ雉ｪ繝ｻ豸育↓</option>
          </select>
        </label>
        <label className="text-sm">
          譛滄俣
          <select
            className="mt-1 w-full rounded border px-2 py-1"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={0}>蛻ｶ髯舌↑縺・/option>
            <option value={7}>逶ｴ霑・譌･</option>
            <option value={30}>逶ｴ霑・0譌･</option>
            <option value={90}>逶ｴ霑・0譌･</option>
          </select>
        </label>
        <label className="text-sm">
          繧ｿ繧ｰ讀懃ｴ｢
          <input
            className="mt-1 w-full rounded border px-2 py-1"
            placeholder="萓・ 蜊ｱ髯ｺ迚ｩ 螳夂ｾｩ"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <div>隱ｭ縺ｿ霎ｼ縺ｿ荳ｭ窶ｦ</div>
      ) : filtered.length === 0 ? (
        <div className="dark:dark-card-default rounded border p-6 text-sm text-gray-600 dark:text-gray-400">隧ｲ蠖薙ち繧ｰ縺後≠繧翫∪縺帙ｓ縲・/div>
      ) : (
        <div className="dark:dark-card-default rounded border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-2 text-left">繧ｿ繧ｰ</th>
                <th className="p-2 text-right">邱乗焚</th>
                <th className="p-2 text-right">荳蠎ｦ縺ｧ繧りｧ｣縺・◆</th>
                <th className="p-2 w-64">Coverage%</th>
                <th className="p-2 text-right">豁｣遲皮紫</th>
                <th className="p-2 text-right">謫堺ｽ・/th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.tag} className="border-t">
                  <td className="p-2">
                    <div>{r.displayName}</div>
                    {r.displayName !== r.tag && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">{r.tag}</div>
                    )}
                  </td>
                  <td className="p-2 text-right tabular-nums">{r.totalQuestions}</td>
                  <td className="p-2 text-right tabular-nums">{r.answeredUnique}</td>
                  <td className="p-2">
                    <div className="flex items-center gap-2">
                      <div className="w-48">
                        <Bar pct={r.coveragePct} />
                      </div>
                      <div className="tabular-nums w-10 text-right">{r.coveragePct}%</div>
                    </div>
                  </td>
                  <td
                    className={`p-2 text-right tabular-nums ${r.accuracyPct < 40 ? 'text-red-600' : ''}`}
                  >
                    {r.accuracyPct}%
                  </td>
                  <td className="p-2 text-right">
                    <a
                      className="rounded bg-primary text-white px-3 py-1"
                      href={`/drill?tags=${encodeURIComponent(r.tag)}&wrongFirst=1`}
                      data-qa={`cta-drill-${r.tag}`}
                    >
                      髮・ｸｭ繝峨Μ繝ｫ
                    </a>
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

