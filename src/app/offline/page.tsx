'use client';

export default function OfflinePage() {
  return (
    <main className="mx-auto max-w-md p-6 text-center space-y-3" id="main">
      <h1 className="text-lg font-semibold">オフラインです</h1>
      <p className="text-gray-600 dark:text-gray-400">
        ネットワークに接続できません。接続後に再読み込みしてください。
      </p>
      <div className="flex justify-center">
        <button
          onClick={() => location.reload()}
          className="rounded bg-primary text-primary-foreground px-4 py-2 min-h-[44px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          再読み込み
        </button>
      </div>
    </main>
  );
}
