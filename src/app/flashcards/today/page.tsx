'use client';

import { useEffect, useState } from 'react';

type DueResponse = {
  dueCount?: number;
  items?: {
    questionId: string;
    stem?: string | null;
    explanation?: string | null;
  }[];
};

type DueItem = {
  questionId: string;
  stem: string;
  explanation?: string | null;
};

export default function FlashcardsTodayPage() {
  const [items, setItems] = useState<DueItem[]>([]);
  const [totalDue, setTotalDue] = useState(0);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const current = items[index];
  const hasNext = index < items.length - 1;

  const load = async () => {
    try {
      const response = await fetch('/api/flashcards/due?limit=20', { cache: 'no-store' });
      if (!response.ok) {
        setItems([]);
        setTotalDue(0);
        setIndex(0);
        setShowAnswer(false);
        return;
      }
      const json = (await response.json()) as DueResponse;
      const mapped = Array.isArray(json?.items)
        ? json.items.map((item) => ({
            questionId: item.questionId,
            stem: item.stem ?? '',
            explanation: item.explanation ?? null,
          }))
        : [];
      setItems(mapped);
      setTotalDue(Number(json?.dueCount ?? mapped.length));
      setIndex(0);
      setShowAnswer(false);
    } catch {
      setItems([]);
      setTotalDue(0);
      setIndex(0);
      setShowAnswer(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const answer = async (result: 'correct' | 'wrong') => {
    if (!current) return;
    try {
      await fetch('/api/flashcards/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: current.questionId, result }),
      });
    } catch {
      // swallow network errors, we still move on to keep UX flowing
    }

    if (hasNext) {
      setIndex((prev) => prev + 1);
      setShowAnswer(false);
      setTotalDue((prev) => Math.max(0, prev - 1));
    } else {
      await load();
    }
  };

  return (
    <main data-page="flashcards-today" className="mx-auto max-w-screen-sm space-y-4 p-6">
      <h1 className="text-xl font-semibold">莉頑律繧・ｋ・・RS・・/h1>
      <div className="text-sm text-gray-600 dark:text-gray-400">
        譛ｬ譌･縺ｮ谿九ｊ:{' '}
        <span data-qa="due-count" className="font-medium tabular-nums">
          {totalDue}
        </span>{' '}
        譫・      </div>

      {!current ? (
        <div className="dark:dark-card-default rounded border p-4 text-sm text-gray-500 dark:text-gray-400">莉頑律縺ｯ繧ゅ≧縺ゅｊ縺ｾ縺帙ｓ縲ゅ♀縺､縺九ｌ縺輔∪・・/div>
      ) : (
        <div className="dark:dark-card-default rounded border bg-white p-4">
          <div className="mb-2 text-xs text-gray-500 dark:text-gray-400">
            {index + 1} / {items.length}
          </div>
          <div className="whitespace-pre-wrap text-sm">{current.stem || '(蝠城｡梧枚縺ｪ縺・'}</div>

          {!showAnswer ? (
            <button
              type="button"
              className="mt-4 rounded bg-primary px-3 py-2 text-white"
              onClick={() => setShowAnswer(true)}
              data-qa="show-answer"
            >
              遲斐∴繧定ｦ九ｋ
            </button>
          ) : (
            <>
              <div className="dark:dark-card-section mt-3 rounded bg-gray-50 p-3 text-sm">
                {current.explanation ?? '隗｣隱ｬ縺ｯ縺ゅｊ縺ｾ縺帙ｓ'}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="rounded border px-3 py-2"
                  onClick={() => answer('wrong')}
                  data-qa="btn-wrong"
                >
                  荳肴ｭ｣隗｣
                </button>
                <button
                  type="button"
                  className="rounded border px-3 py-2"
                  onClick={() => answer('correct')}
                  data-qa="btn-correct"
                >
                  豁｣隗｣
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </main>
  );
}

