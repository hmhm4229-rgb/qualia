import Link from "next/link";

export default function CancelPage() {
  return (
    <main data-page="checkout-cancel" className="mx-auto max-w-screen-md p-6">
      <h1 className="text-xl font-semibold">決済を中止しました</h1>
      <Link href="/pricing" className="mt-4 inline-flex rounded border px-3 py-2">
        プラン一覧へ戻る
      </Link>
    </main>
  );
}

