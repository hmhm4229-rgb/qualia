import Link from "next/link";

export default function SettingsCancelledPage() {
  return (
    <main data-page="settings-cancelled" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-xl font-semibold">解約が完了しました</h1>
      <p className="text-sm text-muted-foreground">ご利用ありがとうございました。またのご利用をお待ちしています。</p>
      <Link href="/" className="inline-flex rounded bg-primary px-3 py-2 text-primary-foreground">
        ダッシュボードへ
      </Link>
    </main>
  );
}


