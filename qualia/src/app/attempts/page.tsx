import Link from "next/link";

const attempts = [
  { id: "a1", title: "模試 #1", score: 72, date: "2025-10-01" },
  { id: "a2", title: "模試 #2", score: 81, date: "2025-10-05" }
];

export default function AttemptsPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">履歴</h1>
        <Link className="btn" href="/api/attempts/export" prefetch={false}>
          CSV出力
        </Link>
      </div>
      <div className="grid gap-3">
        {attempts.map((x) => (
          <div key={x.id} className="card">
            <div className="card-body flex items-center justify-between">
              <div>
                <div className="font-medium">{x.title}</div>
                <div className="text-xs text-gray-500">{x.date}</div>
              </div>
              <div className="text-lg font-bold">{x.score} 点</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
