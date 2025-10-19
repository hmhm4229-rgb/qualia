export default function ForbiddenPage(){
  return (
    <main className="mx-auto max-w-lg p-8 text-center space-y-3" data-page="403">
      <h1 className="text-xl font-semibold">権限がありません</h1>
      <p className="text-muted-foreground">このページにアクセスするには管理者権限が必要です。</p>
      <a className="inline-block rounded border px-4 py-2 mt-2" href="/dashboard">ダッシュボードへ戻る</a>
    </main>
  );
}
