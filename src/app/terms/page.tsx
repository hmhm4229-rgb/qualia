import Footer from '@/components/Footer';

export const metadata = {
  title: '利用規約 | Qualia',
  description: 'Qualiaの利用規約です。',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
          利用規約（Qualia）
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
          最終改定日：2025年10月16日
        </p>

        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p className="mb-6">
            本利用規約（以下「本規約」）は、株式会社井上技研（以下「当社」）が提供する「Qualia」（以下「本サービス」）の利用条件を定めるものです。ユーザーは本規約に同意のうえ本サービスを利用するものとします。
          </p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第1条（適用）
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>本規約は、ユーザーによる本サービスの利用に関する一切の関係に適用されます。</li>
              <li>当社は、本サービスに関し個別規定を定める場合があり、個別規定は本規約の一部を構成します。</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第2条（利用登録）
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>登録希望者は、当社所定の方法により申請し、当社が承認することで登録が完了します。</li>
              <li>申請内容に虚偽や誤記がある場合、当社は登録を拒否できます。</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第3条（アカウント管理）
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              ユーザーは自己の責任においてアカウント情報を管理し、不正利用等により生じた損害について当社は責任を負いません。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第4条（料金と支払）
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>本サービスは無料プランのほか、有料プランを提供します。料金・内容はサイト上に表示します。</li>
              <li>決済はStripeを通じて行われ、当社はカード情報を保持しません。</li>
              <li>デジタル商品のため、支払済み料金の返金は原則行いません。</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第5条（禁止事項）
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>法令または公序良俗に反する行為</li>
              <li>他者の知的財産権・プライバシー侵害</li>
              <li>サービスの運営妨害や不正アクセス</li>
              <li>提供コンテンツの無断転載・再配布</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第6条（知的財産権）
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
              <li>サービス及び関連する知的財産権は当社または正当な権利者に帰属します。</li>
              <li>ユーザーが投稿した内容は本人に著作権が帰属しますが、当社はサービス運営・改善目的で無償利用できます。</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第7条（サービスの変更・中断）
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              当社は事前通知のうえサービス内容を変更・停止できます。天災・外部障害などで一時的に中断することがあります。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第8条（免責）
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              本サービスは試験合格を保証するものではありません。情報の正確性・有用性について当社は保証せず、利用により生じた損害に責任を負いません。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第9条（利用停止）
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              利用規約に違反した場合、当社は予告なく利用を停止または登録を抹消できます。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第10条（規約変更）
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              当社は必要に応じ本規約を改定し、改定後は本サイト上で効力を発生します。
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              第11条（準拠法）
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              本規約は日本法に準拠し、紛争は大阪地方裁判所を専属的管轄とします。
            </p>
          </section>

          <section className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
              事業者情報
            </h2>
            <dl className="space-y-2 text-gray-700 dark:text-gray-300">
              <div>
                <dt className="font-semibold inline">事業者名：</dt>
                <dd className="inline">株式会社井上技研（Qualia運営）</dd>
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
