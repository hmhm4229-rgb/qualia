'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

type Choice = { id: string; label: string; text: string; isCorrect: boolean };
type Q = {
  id: string;
  stem: string;
  explanation?: string | null;
  difficulty?: number | null;
  tags?: string[];
  choices: Choice[];
};

export default function ReviewPlayer({ sessionId }: { sessionId: string }) {
  const [items, setItems] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [showExp, setShowExp] = useState(false);
  const search = useSearchParams();
  const jumpIndex = search?.get('i');
  const jumpQ = search?.get('q');

  useEffect(() => {
    fetch(`/api/mock/sessions/${sessionId}/review/items`)
      .then((r) => r.json())
      .then((j) => {
        const arr = j.items || [];
        setItems(arr);
        let nextIdx = 0;
        if (jumpQ) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const pos = arr.findIndex((x: any) => x.id === jumpQ);
          if (pos >= 0) nextIdx = pos;
        } else if (jumpIndex && /^\d+$/.test(jumpIndex)) {
          nextIdx = Math.max(0, Math.min(arr.length - 1, Number(jumpIndex)));
        }
        setIdx(nextIdx);
        setShowExp(false);
      })
      .catch(() => setItems([]));
  }, [sessionId, jumpIndex, jumpQ]);

  if (!items.length) {
    return <div className="text-sm text-gray-600 dark:text-gray-400">隕狗峩縺怜ｯｾ雎｡縺ｮ蝠城｡後・縺ゅｊ縺ｾ縺帙ｓ縲・/div>;
  }

  const q = items[idx];
  const hasPrev = idx > 0;
  const hasNext = idx < items.length - 1;

  return (
    <div data-qa="review-player" className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400">
        隕狗峩縺・{idx + 1} / {items.length}
        {q?.difficulty ? (
          <span className="ml-2 text-xs rounded bg-gray-100 px-2 py-0.5">
            髮｣譏灘ｺｦ: {q.difficulty}
          </span>
        ) : null}
        {q?.tags?.length ? (
          <span className="ml-2 text-xs rounded bg-primary/10 text-primary px-2 py-0.5">
            繧ｿ繧ｰ: {q.tags.join(' / ')}
          </span>
        ) : null}
      </div>

      <div className="dark:dark-card-default rounded border p-4 bg-white">
        <div className="whitespace-pre-wrap">{q.stem}</div>
        <ul className="mt-3 space-y-2">
          {q.choices.map((c) => (
            <li
              key={c.id}
              className={`rounded border px-3 py-2 ${
                c.isCorrect ? 'border-green-500 bg-green-50' : 'border-gray-200'
              }`}
            >
              <span className="font-medium mr-2">{c.label}.</span>
              {c.text}
              {c.isCorrect && <span className="ml-2 text-xs text-green-700">・域ｭ｣隗｣・・/span>}
            </li>
          ))}
        </ul>

        <button
          className="mt-3 text-sm underline text-primary"
          onClick={() => setShowExp((v) => !v)}
          data-qa="toggle-expl"
        >
          {showExp ? '隗｣隱ｬ繧帝國縺・ : '隗｣隱ｬ繧定ｦ九ｋ'}
        </button>

        {showExp && (
          <div className="dark:dark-card-section mt-2 rounded bg-gray-50 p-3 text-sm text-gray-800">
            {q.explanation || '隗｣隱ｬ縺ｯ縺ゅｊ縺ｾ縺帙ｓ縲・}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          className="rounded border px-3 py-2 disabled:opacity-50"
          onClick={() => {
            setIdx((i) => Math.max(0, i - 1));
            setShowExp(false);
          }}
          disabled={!hasPrev}
          data-qa="btn-prev"
        >
          蜑阪∈
        </button>
        <button
          className="rounded border px-3 py-2 disabled:opacity-50"
          onClick={() => {
            if (hasNext) {
              setIdx((i) => Math.min(items.length - 1, i + 1));
              setShowExp(false);
            }
          }}
          disabled={!hasNext}
          data-qa="btn-next"
        >
          {hasNext ? '谺｡縺ｸ' : '螳御ｺ・}
        </button>
      </div>
    </div>
  );
}

