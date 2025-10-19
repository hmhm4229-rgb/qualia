export function SkeletonCard() {
  return (
    <div className="q-card p-4">
      <div className="q-skel h-6 w-40 mb-3" />
      <div className="q-skel h-24" />
    </div>
  );
}

export function Empty({ title = "データがありません", hint }: { title?: string; hint?: string }) {
  return (
    <div className="q-card p-6 text-center">
      <div className="text-muted-foreground">{title}</div>
      {hint && <div className="q-subtle mt-1">{hint}</div>}
    </div>
  );
}

export function ErrorView({ msg = "読み込みに失敗しました", retry }: { msg?: string; retry?: () => void }) {
  return (
    <div className="q-card p-6 text-center">
      <div className="text-red-300">{msg}</div>
      {retry && (
        <button className="q-btn-ghost mt-3" onClick={retry}>
          再試行
        </button>
      )}
    </div>
  );
}
