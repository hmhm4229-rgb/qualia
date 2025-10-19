'use client';
import { useEffect, useState } from 'react';
import SubjectName from '@/components/intl/SubjectName';

type Item = {
  subject: 'law' | 'physchem' | 'property_fire';
  tag: string;
  weakness: number;
  total: number;
};

export default function WeaknessCtas() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    fetch('/api/weakness?limit=3')
      .then((r) => r.json())
      .then((j) => setItems(j.items || []))
      .catch(() => setItems([]));
  }, []);

  if (!items.length) {
    return (
      <div className="dark:dark-card-default rounded border p-4">
        <div className="text-sm text-gray-500 dark:text-gray-400">弱点チE�Eタがまだありません、E/div>
      </div>
    );
  }

  return (
    <div data-qa="weakness-ctas" className="dark:dark-card-default rounded border p-4">
      <div className="text-sm text-gray-500 dark:text-gray-400">弱点Top3�E�EタチE�Eでドリル�E�E/div>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((it, i) => (
          <a
            key={`${it.subject}-${it.tag}-${i}`}
            data-qa="weak-cta"
            href={`/drill?subject=${encodeURIComponent(it.subject)}&tag=${encodeURIComponent(it.tag)}`}
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm hover:bg-gray-50"
            title={`弱点度 ${it.weakness}/100�E�E=${it.total}�E�`}
          >
            <span className="rounded bg-primary text-primary-foreground px-2 py-0.5 text-xs">
              <SubjectName value={it.subject} />
            </span>
            <span className="font-medium">{it.tag}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">({it.weakness})</span>
          </a>
        ))}
      </div>
    </div>
  );
}

