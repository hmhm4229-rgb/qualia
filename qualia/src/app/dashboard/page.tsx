import Link from "next/link";
import { Sparkline } from "@/components/charts/Sparkline";

function StreakCard() {
  // モック: 連続日数
  const days = 7; // 0/1/10/100 でも崩れない前提でスタイル
  return (
    <div className="card">
      <div className="card-body">
        <div className="card-title">連続学習日数</div>
        <div className="mt-2 text-3xl font-bold" aria-label={`連続${days}日`}>{days} 日</div>
        <p className="text-xs text-gray-500 mt-1">昨日までの実績</p>
      </div>
    </div>
  );
}

function WeakTop3Card() {
  const mock = [
    { name: "法令", series: [10,12,8,14,9,15,16] },
    { name: "物理化学", series: [9,7,11,12,10,9,13] },
    { name: "性質・消火", series: [6,8,5,7,6,8,9] },
  ];
  return (
    <div className="card">
      <div className="card-body">
        <div className="card-title">弱点 Top3</div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {mock.map((m) => (
            <div key={m.name} className="border border-gray-200 rounded-xl p-3">
              <div className="text-sm font-medium">{m.name}</}</div>
              <Sparkline values={m.series} className="w-full h-12 mt-2 text-brand-600" />
              <Link className="btn btn-primary mt-2 w-full" href={`/drill?subject=${encodeURIComponent(m.name)}`}>
                弱点ドリルへ
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StreakCard />
        <div className="card"><div className="card-body"><div className="card-title">今日のミッション</div><p className="mt-2 text-gray-600">弱点問題を10問、模試を1回。</p></div></div>
        <div className="card"><div className="card-body"><div className="card-title">進捗リング（簡易）</div><p className="mt-2 text-gray-600">実装は後でエージェントに任せます。</p></div></div>
      </div>
      <WeakTop3Card />
      <div className="flex gap-2">
        <Link className="btn btn-primary" href="/mock">模擬試験を開始</Link>
        <Link className="btn" href="/drill">ドリルへ</Link>
      </div>
    </div>
  );
}
