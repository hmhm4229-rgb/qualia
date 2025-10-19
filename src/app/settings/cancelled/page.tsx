import Link from "next/link";

export default function SettingsCancelledPage() {
  return (
    <main data-page="settings-cancelled" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-xl font-semibold">解紁E��完亁E��ました</h1>
      <p className="text-sm text-muted-foreground">ご利用ありがとぁE��ざいました。また�Eご利用をお征E��してぁE��す、E/p>
      <Link href="/" className="inline-flex rounded bg-primary px-3 py-2 text-primary-foreground">
        ダチE��ュボ�Eドへ
      </Link>
    </main>
  );
}


