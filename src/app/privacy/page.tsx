import Footer from '@/components/Footer';

export const metadata = {
  title: 'プライバシーポリシー | Qualia',
  description: 'Qualiaのプライバシーポリシーです。',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
          プライバシーポリシー（Qualia）
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
          最終改定日：2025年10月16日
        </p>

        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p className="mb-6">
            株式会社井上技研（以下「当社」）は、「Qualia」（以下「本サービス」）における個人情報の取扱いについて、以下の通り定めます。
          </p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              取得する情報
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>メールアドレス、氏名、認証情報</li>
              <li>学習履歴、スコア、利用日時、デバイス情報</li>
              <li>決済情報（Stripeを通じ安全に処理。カード番号は保持しません）</li>
              <li>IPアドレス、ブラウザ、OS、Cookie情報</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              利用目的
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>アカウント登録、認証、サポート対応</li>
              <li>学習データ管理、機能改善、品質向上</li>
              <li>課金処理および利用状況確認</li>
              <li>不正防止、法令遵守対応</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第三者提供
            </h2>
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              以下の事業者へ必要範囲で情報を共有する場合があります：
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>Stripe, Inc.（決済処理）</li>
              <li>OpenAI, L.L.C.（AI生成機能）</li>
              <li>その他分析・ホスティング関連事業者</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              安全管理措置
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              当社はアクセス制限・暗号化等により、個人情報の漏えい・滅失・改ざんを防止します。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              保管期間と削除
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              利用目的の達成に必要な期間のみ情報を保管し、不要となった場合は削除または匿名化します。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              開示・訂正・削除
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              ユーザーは自身の情報の開示・訂正・削除等を求めることができます。以下までご連絡ください。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              改定
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              法令変更や運営上の必要に応じて本ポリシーを改定し、改定後はサイト上に掲載します。
            </p>
          </section>

          <section className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              事業者情報
            </h2>
            <dl className="space-y-2 text-gray-700 dark:text-gray-300">
              <div>
                <dt className="font-semibold inline">株式会社井上技研（Qualia運営）</dt>
              </div>
              <div>
                <dt className="font-semibold inline">所在地：</dt>
                <dd className="inline">大阪府大阪市生野区田島６丁目14番30号</dd>
              </div>
              <div>
                <dt className="font-semibold inline">代表者：</dt>
                <dd className="inline">井上 裕幸</dd>
              </div>
              <div>
                <dt className="font-semibold inline">お問い合わせ：</dt>
                <dd className="inline">qualia.sikaku@gmail.com</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              ※電話での対応は行っておりません。メールにてご連絡ください。
            </p>
          </section>
        </div>

        <Footer />
      </div>
    </div>
  );
}
