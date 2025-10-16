'use client';

import { useEffect, useState } from 'react';

type SubjectRow = {
  key: string;
  name: string;
  totalQuestions: number;
  answered: number;
  recommendedSec: number;
  spentSec: number;
  remainingSec: number;
};

type ProgressPayload = {
  sessionId: string;
  overall: { durationSec: number; elapsedSec: number; remainingSec: number };
  subjects: SubjectRow[];
};

function formatSeconds(total: number) {
  const clamped = Math.max(0, Math.floor(total));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function SectionTimeBars({ sessionId }: { sessionId: string }) {
  const [data, setData] = useState<ProgressPayload | null>(null);

  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      try {
        const res = await fetch(`/api/mock/sessions/${sessionId}/progress`, { cache: 'no-store' });
        if (!res.ok) return;
        const json = (await res.json()) as ProgressPayload;
        if (!disposed) {
          setData(json);
        }
      } catch {
        // ignore network errors
      } finally {
        if (!disposed) {
          timer = setTimeout(load, 2000);
        }
      }
    };

    load();

    return () => {
      disposed = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [sessionId]);

  if (!data) {
    return <div className="text-sm text-gray-500 dark:text-gray-400">読み込み中…</div>;
  }

  return (
    <div data-qa="section-time-bars" className="space-y-3">
      <div className="text-sm">
        全体 残り:{' '}
        <span data-qa="overall-remaining" className="tabular-nums font-medium">
          {formatSeconds(data.overall.remainingSec)}
        </span>
        <span className="ml-2 text-gray-500 dark:text-gray-400">
          （経過 {formatSeconds(data.overall.elapsedSec)} / 合計 {formatSeconds(data.overall.durationSec)}）
        </span>
      </div>
      {data.subjects.map((subject) => {
        const recommended = Math.max(1, subject.recommendedSec);
        const ratio = Math.min(1, subject.spentSec / recommended);
        const width = `${Math.round(ratio * 100)}%`;
        const over = subject.spentSec > subject.recommendedSec;
        return (
          <div key={subject.key} className="dark:dark-card-section rounded border p-3">
            <div className="flex items-center justify-between text-sm">
              <div className="font-medium">{subject.name}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                回答 {subject.answered}/{subject.totalQuestions}
              </div>
            </div>
            <div
              className="relative mt-2 h-3 w-full overflow-hidden rounded bg-gray-100"
              aria-label={`${subject.name}の配分バー`}
            >
              <div
                className={`h-3 ${over ? 'bg-red-500' : 'bg-indigo-500'}`}
                style={{ width }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-xs tabular-nums">
              <div>推奨 {formatSeconds(subject.recommendedSec)}</div>
              <div>
                消化{' '}
                <span data-qa={`sec-${subject.key}-spent`}>{formatSeconds(subject.spentSec)}</span>{' '}
                / 残り {formatSeconds(subject.remainingSec)}
              </div>
            </div>
            {over && (
              <div className="mt-1 text-xs text-red-600 dark:text-red-400">推奨を超過しています。次は他の科目を優先。</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
