'use client';
import { useEffect, useState } from 'react';

interface AiDraftProps {
  questionId: string;
  chosenLabel: string;
  userId: string;
}

export default function AiDraft({ questionId, chosenLabel, userId }: AiDraftProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  useEffect(() => {
    async function fetchDraft() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/explanations/draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId, chosenLabel, userId })
        });

        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          if (res.status === 429) {
            setError('本日の生成上限に達しました。明日またお試しください。');
          } else {
            setError(json.error || '解説の生成に失敗しました');
          }
          return;
        }

        const json = await res.json();
        setDraft(json.draft?.draftText || null);
        setDraftId(json.draft?.id || null);
      } catch (err) {
        setError('解説の生成に失敗しました');
        console.error('Failed to fetch AI draft:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchDraft();
  }, [questionId, chosenLabel, userId]);

  async function submitFeedback(rating: number) {
    if (!draftId || feedbackGiven) return;

    try {
      await fetch('/api/explanations/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftId, userId, rating })
      });
      setFeedbackGiven(true);
    } catch (err) {
      console.error('Failed to submit feedback:', err);
    }
  }

  if (loading) {
    return (
      <div className="mt-3 rounded border bg-blue-50 dark:bg-blue-900/20 p-3 text-sm">
        <div className="font-semibold mb-2">🤖 AI解説を生成中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-3 rounded border bg-red-50 dark:bg-red-900/20 p-3 text-sm">
        <div className="font-semibold text-red-700 dark:text-red-300 mb-2">AI解説</div>
        <div className="text-red-600 dark:text-red-400">{error}</div>
      </div>
    );
  }

  if (!draft) return null;

  return (
    <div className="mt-3 rounded border bg-blue-50 dark:bg-blue-900/20 p-3 text-sm" data-qa="ai-draft">
      <div className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
        🤖 AI解説（ドラフト）
      </div>
      <div className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap mb-3">
        {draft}
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className="text-gray-600 dark:text-gray-400">役に立ちましたか？</span>
        {!feedbackGiven ? (
          <>
            <button
              className="rounded bg-green-600 text-white px-2 py-1 min-h-[32px] hover:bg-green-700 disabled:opacity-50"
              onClick={() => submitFeedback(5)}
              data-qa="feedback-helpful"
            >
              役に立った
            </button>
            <button
              className="rounded bg-gray-400 text-white px-2 py-1 min-h-[32px] hover:bg-secondary0 disabled:opacity-50"
              onClick={() => submitFeedback(2)}
              data-qa="feedback-not-helpful"
            >
              イマイチ
            </button>
          </>
        ) : (
          <span className="text-green-600 dark:text-green-400">フィードバックありがとうございます</span>
        )}
      </div>
    </div>
  );
}
