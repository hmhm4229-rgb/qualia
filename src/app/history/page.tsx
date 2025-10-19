"use client";
import { useEffect, useState, useRef } from 'react';
import { t, fmtDate, getLocaleFromCookie } from '@/lib/i18n';

type Attempt = {
  id: string;
  kind: string;
  qualificationCode: string;
  perSubject?: { law?: number; physchem?: number; property_fire?: number };
  scoreOverall?: number;
  startedAt: string;
  endedAt: string;
};

function CsvExportBar() {
  // Default to last 7 days
  const [from, setFrom] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [to, setTo] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [subject, setSubject] = useState<string>('all');
  const [kind, setKind] = useState<string>('all');
  const [detail, setDetail] = useState<'summary' | 'answers'>('summary');

  function buildUrl() {
    const p = new URLSearchParams();
    p.set('from', from);
    p.set('to', to);
    p.set('subject', subject);
    p.set('kind', kind);
    p.set('detail', detail);
    p.set('qualification', 'otsu4');
    return `/api/history/export?` + p.toString();
  }

  return (
    <div className="dark:dark-card-default rounded border p-3 space-y-3" data-qa="csv-bar">
      <div className="text-sm">
        <div className="text-gray-600 dark:text-gray-400 mb-1">期間</div>
        <div className="flex gap-2">
          <input
            type="date"
            className="rounded border px-2 py-1"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
          <span className="self-center text-xs text-gray-500">、E/span>
          <input
            type="date"
            className="rounded border px-2 py-1"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="text-sm">
          <div className="text-gray-600 dark:text-gray-400 mb-1">科目</div>
          <select
            className="rounded border px-2 py-1"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            data-qa="sel-subject"
          >
            <option value="all">全科目</option>
            <option value="law">法令</option>
            <option value="physchem">物匁E/option>
            <option value="property_fire">性涁E/option>
          </select>
        </div>
        <div className="text-sm">
          <div className="text-gray-600 dark:text-gray-400 mb-1">種別</div>
          <select
            className="rounded border px-2 py-1"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            data-qa="sel-kind"
          >
            <option value="all">全て</option>
            <option value="drill">ドリル</option>
            <option value="mock">模試</option>
          </select>
        </div>
        <div className="text-sm">
          <div className="text-gray-600 dark:text-gray-400 mb-1">詳細度</div>
          <select
            className="rounded border px-2 py-1"
            value={detail}
            onChange={(e) => setDetail(e.target.value as 'summary' | 'answers')}
            data-qa="sel-detail"
          >
            <option value="summary">サマリー</option>
            <option value="answers">回答詳細</option>
          </select>
        </div>
      </div>
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          window.open(buildUrl(), '_blank');
        }}
        className="block w-full rounded bg-primary text-primary-foreground px-4 py-2 text-sm text-center"
        data-qa="btn-download"
      >
        CSV出劁E      </a>
    </div>
  );
}

function useInfiniteHistory() {
  const [items, setItems] = useState<Attempt[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load(next?: string | null) {
    setLoading(true);
    const p = new URLSearchParams();
    if (next) p.set('cursor', next);
    const j = await fetch('/api/history/list?' + p.toString()).then(r => r.json()).catch(() => ({ items: [] }));
    setItems(v => [...v, ...(j.items || [])]);
    setCursor(j.nextCursor || null);
    setLoading(false);
  }

  useEffect(() => { load(null); }, []);

  return { items, cursor, load, loading };
}

export default function HistoryPage() {
  const { items, cursor, load, loading } = useInfiniteHistory();
  const [locale, setLocale] = useState<'ja' | 'en'>('ja');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocale(getLocaleFromCookie(document.cookie));
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && cursor && !loading) load(cursor);
      });
    }, { rootMargin: '800px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [cursor, loading]);

  return (
    <main data-page="history" className="mx-auto max-w-screen-md p-6">
      <h1 className="text-xl font-semibold">{t('nav.history', locale)}</h1>
      <CsvExportBar />
      <div data-qa="history-list" className="mt-4 space-y-2">
        {items.map((it) => (
          <div
            key={it.id}
            data-qa="history-item"
            data-score={it.scoreOverall ?? 0}
            className="dark:dark-card-default rounded-lg border p-3"
          >
            <div className="text-sm tabular-nums">
              {it.kind.toUpperCase()} / {it.qualificationCode} / {it.scoreOverall ?? 0}%
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{fmtDate(it.endedAt, locale)}</div>
          </div>
        ))}
        {items.length === 0 && !loading && (
          <div data-qa="history-item" data-score={0} className="dark:dark-card-default rounded-lg border p-3">
            <div className="text-sm tabular-nums">履歴はまだありません</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">問題を解くと履歴が表示されまぁE/div>
          </div>
        )}
        <div ref={ref} className="h-10" />
        {loading && <div className="text-xs text-muted mt-2">読み込み中…</div>}
      </div>
    </main>
  );
}

