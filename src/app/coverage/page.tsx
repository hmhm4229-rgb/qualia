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
    // タグ辞書を取得（科目が指定されてぁE��場合�Eそ�E科目、なければlaw�E�E    const subj = subject || 'law';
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
    // 辞書を使って displayName を付与し、hidden を除外し、ソーチE    const dictMap = new Map(dictItems.map((d) => [d.canonicalTag, d]));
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
      <h1 className="text-lg font-semibold">タグ別 学習カバレチE��</h1>

      <div className="dark:dark-card-default rounded border p-3 grid sm:grid-cols-4 gap-3 items-end">
        <label className="text-sm">
          賁E��
          <select
            className="mt-1 w-full rounded border px-2 py-1"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
          >
            <option value="otsu4">乁E</option>
          </select>
        </label>
        <label className="text-sm">
          科目
          <select
            className="mt-1 w-full rounded border px-2 py-1"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="">すべて</option>
            <option value="law">法令</option>
            <option value="physchem">物琁E��学</option>
            <option value="property_fire">性質・消火</option>
          </select>
        </label>
        <label className="text-sm">
          期間
          <select
            className="mt-1 w-full rounded border px-2 py-1"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={0}>制限なぁE/option>
            <option value={7}>直迁E日</option>
            <option value={30}>直迁E0日</option>
            <option value={90}>直迁E0日</option>
          </select>
        </label>
        <label className="text-sm">
          タグ検索
          <input
            className="mt-1 w-full rounded border px-2 py-1"
            placeholder="侁E 危険物 定義"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <div>読み込み中…</div>
      ) : filtered.length === 0 ? (
        <div className="dark:dark-card-default rounded border p-6 text-sm text-gray-600 dark:text-gray-400">該当タグがありません、E/div>
      ) : (
        <div className="dark:dark-card-default rounded border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-gray-600">
              <tr>
                <th className="p-2 text-left">タグ</th>
                <th className="p-2 text-right">総数</th>
                <th className="p-2 text-right">一度でも解ぁE��</th>
                <th className="p-2 w-64">Coverage%</th>
                <th className="p-2 text-right">正答率</th>
                <th className="p-2 text-right">操佁E/th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.tag} className="border-t">
                  <td className="p-2">
                    <div>{r.displayName}</div>
                    {r.displayName !== r.tag && (
                      <div className="text-xs text-muted-foreground dark:text-gray-400">{r.tag}</div>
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
                      className="rounded bg-primary text-primary-foreground px-3 py-1"
                      href={`/drill?tags=${encodeURIComponent(r.tag)}&wrongFirst=1`}
                      data-qa={`cta-drill-${r.tag}`}
                    >
                      雁E��ドリル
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

