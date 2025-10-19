'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

type Choice = { id: string; label: string; text: string; isCorrect: boolean };
type Q = { id: string; slug?: string; stem: string; choices: Choice[] };

export default function ReviewListPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || '';
  const router = useRouter();
  const [items, setItems] = useState<Q[]>([]);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/mock/sessions/${id}/review/items`)
      .then(r => r.json())
      .then(j => setItems(j.items || []))
      .catch(() => setItems([]));
  }, [id]);

  return (
    <main data-page="mock-review-list" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-lg font-semibold">間違えた問題の一覧</h1>
      {!items.length ? (
        <div className="text-sm text-muted-foreground">誤答はありません。</div>
      ) : (
        <ul className="space-y-2">
          {items.map((q, i) => (
            <li key={q.id} className="rounded border p-3">
              <div className="text-xs text-muted-foreground mb-1">
                #{i + 1} {q.slug || q.id.slice(0, 8)}
              </div>
              <div className="line-clamp-2">{q.stem}</div>
              <div className="mt-2">
                <button
                  className="rounded border px-3 py-1 text-sm"
                  onClick={() => router.push(`/mock/${id}/review?i=${i}`)}
                  data-qa="btn-jump-review"
                >
                  この問題から復習
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
