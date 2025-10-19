'use client';

import { useEffect, useState } from 'react';
import PlanGate from '@/components/PlanGate';
import haptics from '@/lib/haptics';

type Card = {
  questionId: string;
  subjectKey?: string | null;
  slug?: string | null;
  stem: string;
  explanation?: string | null;
  choices: { label: string; text: string; isCorrect: boolean }[];
};

export default function FlashcardsPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [idx, setIdx] = useState(0);
  const [show, setShow] = useState(false);
  const [dueCount, setDueCount] = useState(0);
  const [forbidden, setForbidden] = useState(false);
  const current = cards[idx];

  async function load() {
    try {
      const res = await fetch('/api/flashcards/due?limit=10');
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      const json = (await res.json()) as { items?: Card[]; dueCount?: number };
      setCards(json.items ?? []);
      setDueCount(json.dueCount ?? 0);
      setIdx(0);
      setShow(false);
      setForbidden(false);
    } catch (error) {
      console.error('flashcards/due failed', error);
      setCards([]);
      setIdx(0);
      setShow(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function review(result: 'correct' | 'wrong') {
    if (!current) return;
    // Haptic feedback based on result
    if (result === 'correct') {
      haptics.flashcardCorrect();
    } else {
      haptics.flashcardWrong();
    }
    try {
      await fetch('/api/flashcards/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: current.questionId, result }),
      });
      setDueCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('flashcards/review failed', error);
    }
    setIdx((prev) => Math.min(cards.length, prev + 1));
    setShow(false);
  }

  function later() {
    if (!current) return;
    setCards((prev) => {
      const next = [...prev];
      const [card] = next.splice(idx, 1);
      next.push(card);
      return next;
    });
    setShow(false);
  }

  const allDone = !current;

  if (forbidden) {
    return (
      <main className="p-6">
        <PlanGate title="繝輔Λ繝・す繝･繧ｫ繝ｼ繝峨・譛画侭讖溯・縺ｧ縺・ message="Light/Pro 縺ｧ縺泌茜逕ｨ縺・◆縺縺代∪縺吶・ />
      </main>
    );
  }

  return (
    <main data-page="flashcards" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-lg font-semibold">繝輔Λ繝・す繝･繧ｫ繝ｼ繝・/h1>
      <div className="dark:dark-card-default rounded border p-3 flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">譛滓律繧ｫ繝ｼ繝・/div>
        <div className="text-lg font-semibold tabular-nums" data-qa="due-count">
          {dueCount}
        </div>
      </div>

      {allDone ? (
        <div className="dark:dark-card-default rounded border p-6 text-center">
          <div className="text-lg font-medium" data-qa="done">
            譛ｬ譌･縺ｮ繧ｫ繝ｼ繝峨・縺ゅｊ縺ｾ縺帙ｓ 脂
          </div>
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">繝峨Μ繝ｫ縺ｧ髢馴＆縺医◆蝠城｡後・閾ｪ蜍輔〒縺薙％縺ｫ蜈･繧翫∪縺吶・/div>
          <a className="mt-4 inline-block rounded border px-3 py-2 text-sm" href="/drill">
            繝峨Μ繝ｫ縺ｸ
          </a>
          <button
            className="mt-4 ml-2 inline-block rounded bg-primary px-3 py-2 text-sm text-white"
            onClick={() => void load()}
          >
            蜀崎ｪｭ縺ｿ霎ｼ縺ｿ
          </button>
        </div>
      ) : (
        <section className="dark:dark-card-default rounded border p-4">
          <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">
            [{current.subjectKey}] slug: {current.slug}
          </div>
          <div className="whitespace-pre-wrap text-base" data-qa="card-question">
            {current.stem}
          </div>

          {!show ? (
            <div className="mt-4">
              <button
                className="rounded bg-primary px-4 py-2 text-white"
                onClick={() => {
                  haptics.showAnswer();
                  setShow(true);
                }}
                data-qa="btn-show"
              >
                遲斐∴繧定ｦ九ｋ
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3" data-qa="answer-area">
              {current.explanation && (
                <div className="dark:dark-card-section rounded bg-gray-50 p-3">
                  <div className="text-sm text-gray-600 dark:text-gray-400">隗｣隱ｬ</div>
                  <div className="mt-1">{current.explanation}</div>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  className="rounded border px-4 py-2 text-sm"
                  onClick={() => void review('wrong')}
                  data-qa="btn-later"
                >
                  縺ゅ→縺ｧ
                </button>
                <button
                  className="rounded bg-primary px-4 py-2 text-white text-sm"
                  onClick={() => void review('correct')}
                  data-qa="btn-now"
                >
                  縺ｧ縺阪◆
                </button>
              </div>
            </div>
          )}

          <div className="mt-3 text-xs text-gray-500 dark:text-gray-400" data-qa="card-progress">
            繧ｫ繝ｼ繝・{idx + 1} / {cards.length}
          </div>
        </section>
      )}
    </main>
  );
}

