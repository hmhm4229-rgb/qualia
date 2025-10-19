import Footer from '@/components/Footer';

export const metadata = {
  title: '特定商取引法に基づく表記 | Qualia',
  description: 'Qualiaの特定商取引法に基づく表記です。',
};

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-card dark:bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-foreground dark:text-foreground">
          特定商取引法に基づく表記（Qualia）
        </h1>

        <div className="prose prose-slate dark:prose-invert max-w-none">
          <section className="mb-8">
            <dl className="space-y-4">
              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  販売事業者
                </dt>
                <dd className="text-foreground">
                  株式会社井上技研（Qualia運営）
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  責任者
                </dt>
                <dd className="text-foreground">
                  代表取締役　井上 裕幸
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  所在地
                </dt>
                <dd className="text-foreground">
                  大阪府大阪市生野区田島６丁目14番30号
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  お問い合わせ
                </dt>
                <dd className="text-foreground">
                  qualia.sikaku@gmail.com
                  <p className="mt-2 text-sm text-muted-foreground">
                    ※電話での対応は行っておりません。メールにてご連絡ください。
                  </p>
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  販売価格
                </dt>
                <dd className="text-foreground">
                  サイト上に表示（例：Free ¥0 / Light ¥980 / Pro ¥1,480・税込）
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  支払方法
                </dt>
                <dd className="text-foreground">
                  Stripeによるクレジットカード決済
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  支払時期
                </dt>
                <dd className="text-foreground">
                  購入時に決済確定（サブスクは更新日に自動決済）
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  サービス提供時期
                </dt>
                <dd className="text-foreground">
                  決済完了後ただちに利用可能
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  商品代金以外の必要料金
                </dt>
                <dd className="text-foreground">
                  なし
                </dd>
              </div>

              <div className="border-b border dark:border pb-4">
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  返品・キャンセル
                </dt>
                <dd className="text-foreground">
                  デジタル商品のため返金不可
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-foreground dark:text-foreground mb-2">
                  動作環境
                </dt>
                <dd className="text-foreground">
                  主要ブラウザ・スマートフォン最新版を推奨（通信費はお客様負担）
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <Footer />
      </div>
    </div>
  );
}
