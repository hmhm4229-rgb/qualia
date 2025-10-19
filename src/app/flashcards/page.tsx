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
        <PlanGate title="フラチE��ュカード�E有料機�EでぁE message="Light/Pro でご利用ぁE��だけます、E />
      </main>
    );
  }

  return (
    <main data-page="flashcards" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-lg font-semibold">フラチE��ュカーチE/h1>
      <div className="dark:dark-card-default rounded border p-3 flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">期日カーチE/div>
        <div className="text-lg font-semibold tabular-nums" data-qa="due-count">
          {dueCount}
        </div>
      </div>

      {allDone ? (
        <div className="dark:dark-card-default rounded border p-6 text-center">
          <div className="text-lg font-medium" data-qa="done">
            本日のカード�Eありません 🎉
          </div>
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">ドリルで間違えた問題�E自動でここに入ります、E/div>
          <a className="mt-4 inline-block rounded border px-3 py-2 text-sm" href="/drill">
            ドリルへ
          </a>
          <button
            className="mt-4 ml-2 inline-block rounded bg-primary px-3 py-2 text-sm text-primary-foreground"
            onClick={() => void load()}
          >
            再読み込み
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
                className="rounded bg-primary px-4 py-2 text-primary-foreground"
                onClick={() => {
                  haptics.showAnswer();
                  setShow(true);
                }}
                data-qa="btn-show"
              >
                答えを見る
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3" data-qa="answer-area">
              {current.explanation && (
                <div className="dark:dark-card-section rounded bg-gray-50 p-3">
                  <div className="text-sm text-gray-600 dark:text-gray-400">解説</div>
                  <div className="mt-1">{current.explanation}</div>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  className="rounded border px-4 py-2 text-sm"
                  onClick={() => void review('wrong')}
                  data-qa="btn-later"
                >
                  あとで
                </button>
                <button
                  className="rounded bg-primary px-4 py-2 text-primary-foreground text-sm"
                  onClick={() => void review('correct')}
                  data-qa="btn-now"
                >
                  できた
                </button>
              </div>
            </div>
          )}

          <div className="mt-3 text-xs text-gray-500 dark:text-gray-400" data-qa="card-progress">
            カーチE{idx + 1} / {cards.length}
          </div>
        </section>
      )}
    </main>
  );
}

