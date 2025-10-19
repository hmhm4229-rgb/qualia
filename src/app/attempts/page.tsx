"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const attempts = [
  { id: "a1", title: "模試 #1", score: 72, date: "2025-10-01", tags: ["law"] },
  { id: "a2", title: "模試 #2", score: 81, date: "2025-10-05", tags: ["physchem"] }
];

export default function AttemptsPage() {
  const [query, setQuery] = useState("");
  const [desc, setDesc] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? attempts.filter((x) => `${x.title} ${x.tags.join(" ")}`.toLowerCase().includes(q))
      : attempts.slice();
    base.sort((a, b) => (desc ? b.score - a.score : a.score - b.score));
    return base;
  }, [query, desc]);

  return (
    <div className="space-y-4" data-page="result">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">履歴</h1>
        <div className="flex items-center gap-2">
          <input
            type="search"
            placeholder="検索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input"
            aria-label="検索"
            data-qa="search"
          />
          <button
            type="button"
            className="btn"
            onClick={() => setDesc((v) => !v)}
            aria-label="並び替え"
            data-qa="sort-toggle"
            data-order={desc ? "desc" : "asc"}
          >
            並び替え
          </button>
          <Link className="btn" href="/api/attempts/export" prefetch={false}>CSV出力</Link>
        </div>
      </div>
      <div className="grid gap-3" data-qa="result-list">
        {filtered.map((x) => (
          <div key={x.id} className="card" data-qa="result-item" data-score={x.score}>
            <div className="card-body flex items-center justify-between">
              <div>
                <div className="font-medium">{x.title}</div>
                <div className="text-xs text-muted-foreground">{x.date}</div>
                <span className="sr-only">{x.tags.join(" ")}</span>
              </div>
              <div className="text-lg font-bold">{x.score} 点</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
