'use client';
import { useEffect, useState, useCallback } from 'react';
import TableWrap from '@/components/TableWrap';

type Draft = {
  id: string;
  questionId: string;
  userId: string;
  chosenLabel: string;
  draftText: string;
  status: string;
  sourceModel?: string;
  tokens?: number;
  createdAt: string;
  avgRating: number | null;
  feedbackCount: number;
  question: {
    id: string;
    stem: string;
    slug: string;
    choices: Array<{ label: string; text: string; isCorrect: boolean }>;
  };
  user: {
    id: string;
    email: string;
    name?: string;
  };
};

export default function AdminExplanationsPage() {
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected' | 'spam'>('pending');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [busyId, setBusyId] = useState<string>('');
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    // Get userId from session/cookie (simplified for now)
    const uid = localStorage.getItem('qualia:userId') || 'demo-user-id';
    setUserId(uid);
  }, []);

  const load = useCallback(async () => {
    if (!userId) return;
    const j = await fetch(`/api/admin/explanations?status=${status}&userId=${userId}`)
      .then(r => r.json())
      .catch(() => ({ drafts: [] }));
    setDrafts(j.drafts || []);
  }, [userId, status]);

  useEffect(() => {
    if (userId) void load();
  }, [status, userId, load]);

  async function review(id: string, action: 'approve' | 'reject' | 'spam') {
    setBusyId(id);
    await fetch('/api/admin/explanations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draftId: id, action, userId })
    });
    setBusyId('');
    load();
  }

  return (
    <main className="mx-auto max-w-screen-xl p-6 space-y-4" data-page="admin-explanations">
      <h1 className="text-lg font-semibold">AI解説ドラフト審査</h1>

      <div className="flex items-center gap-2">
        <label className="text-sm">
          状態
          <select
            className="ml-2 rounded border px-2 py-1 min-h-[44px]"
            value={status}
            onChange={e => setStatus(e.target.value as 'pending' | 'approved' | 'rejected' | 'spam')}
          >
            <option value="pending">pending</option>
            <option value="approved">approved</option>
            <option value="rejected">rejected</option>
            <option value="spam">spam</option>
          </select>
        </label>
        <button
          className="ml-auto rounded border px-3 py-2 text-sm min-h-[44px]"
          onClick={load}
        >
          更新
        </button>
      </div>

      <TableWrap>
        <table className="w-full text-sm border-collapse">
          <thead className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
            <tr>
              <th className="p-2 text-left border">作成日時</th>
              <th className="p-2 text-left border">問題</th>
              <th className="p-2 text-left border">誤答</th>
              <th className="p-2 text-left border">解説ドラフト</th>
              <th className="p-2 text-left border">モデル</th>
              <th className="p-2 text-left border">評価</th>
              <th className="p-2 text-right border">操作</th>
            </tr>
          </thead>
          <tbody>
            {drafts.map(d => (
              <tr key={d.id} className="border-t align-top">
                <td className="p-2 border">{new Date(d.createdAt).toLocaleString('ja-JP')}</td>
                <td className="p-2 border">
                  <div className="max-w-[300px] truncate" title={d.question.stem}>
                    {d.question.stem}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {d.question.slug}
                  </div>
                </td>
                <td className="p-2 border">
                  <div className="font-semibold">{d.chosenLabel}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    {d.question.choices.find(c => c.label === d.chosenLabel)?.text}
                  </div>
                </td>
                <td className="p-2 border">
                  <div className="max-w-[400px] whitespace-pre-wrap text-xs">
                    {d.draftText}
                  </div>
                </td>
                <td className="p-2 border text-xs">
                  {d.sourceModel || '-'}
                  {d.tokens && <div className="text-gray-500">({d.tokens} tokens)</div>}
                </td>
                <td className="p-2 border text-center">
                  {d.avgRating !== null ? (
                    <div>
                      <div className="font-semibold">{d.avgRating.toFixed(1)}</div>
                      <div className="text-xs text-gray-500">({d.feedbackCount}件)</div>
                    </div>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="p-2 border text-right space-x-1">
                  {status === 'pending' && (
                    <>
                      <button
                        className="rounded bg-green-600 text-white px-2 py-1 text-xs min-h-[44px] disabled:opacity-50"
                        disabled={busyId === d.id}
                        onClick={() => review(d.id, 'approve')}
                      >
                        承認
                      </button>
                      <button
                        className="rounded bg-yellow-600 text-white px-2 py-1 text-xs min-h-[44px] disabled:opacity-50"
                        disabled={busyId === d.id}
                        onClick={() => review(d.id, 'reject')}
                      >
                        却下
                      </button>
                      <button
                        className="rounded bg-red-600 text-white px-2 py-1 text-xs min-h-[44px] disabled:opacity-50"
                        disabled={busyId === d.id}
                        onClick={() => review(d.id, 'spam')}
                      >
                        スパム
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {drafts.length === 0 && (
              <tr>
                <td className="p-2 text-sm text-gray-600 dark:text-gray-400 border" colSpan={7}>
                  ドラフトなし
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </TableWrap>
    </main>
  );
}
