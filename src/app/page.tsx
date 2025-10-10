import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="card">
        <div className="card-body">
          <h1 className="text-2xl font-bold">最短で合格へ。</h1>
          <p className="mt-2 text-gray-600">弱点分析・ドリル・模擬試験まで、シンプルに。</p>
          <div className="mt-4 flex gap-2">
            <Link className="btn btn-primary" href="/dashboard">はじめる</Link>
            <Link className="btn" href="/mock">模擬試験</Link>
            <button 
              className="btn"
              onClick={() => fetch('/api/ping').then(r => r.json()).then(console.log).catch(console.error)}
            >
              Pingテスト
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-body">
          <h2 className="card-title">Qualia とは？</h2>
          <p className="mt-2 text-gray-600">スマホ最適・短時間サイクル・即時フィードバック。</p>
        </div>
      </section>

      {/* 一番下：資格選択 */}
      <section className="card">
        <div className="card-body">
          <h2 className="card-title">資格を選ぶ</h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { name: "危険物取扱者 乙4", q: "otsu4" },
              { name: "宅地建物取引士", q: "takken" },
              { name: "FP2級", q: "fp2" },
            ].map((x) => (
              <div key={x.q} className="card">
                <div className="card-body">
                  <div className="font-medium">{x.name}</div>
                  <Link className="btn btn-primary mt-3" href={`/drill?exam=${x.q}`}>
                    問題集へ →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
