// Test page to preview signin buttons without authentication requirement
import SignInButtons from "@/components/auth/SignInButtons";

export default function TestSignInPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 shadow-lg">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">サインインボタンプレビュー</h1>
        <p className="mt-1 text-sm text-zinc-400">モバイル対応のボタンデザインテスト</p>

        <div className="mt-6">
          <SignInButtons callbackUrl="/dashboard" />
        </div>

        <div className="mt-6 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700">
          <h2 className="text-sm font-semibold text-zinc-300 mb-2">デザイン仕様:</h2>
          <ul className="text-xs text-zinc-400 space-y-1">
            <li>• モバイル: 高さ 48px (h-12)</li>
            <li>• タブレット以上: 高さ 56px (sm:h-14)</li>
            <li>• テキスト: 16px → 18px (sm:text-lg)</li>
            <li>• シャドウ: shadow-md → hover:shadow-lg</li>
            <li>• タップ効果: active:scale-[0.98]</li>
            <li>• フォーカスリング: focus:ring-4</li>
          </ul>
        </div>

        <p className="mt-4 text-xs text-zinc-500 text-center">
          このページは開発用テストページです
        </p>
      </div>
    </main>
  );
}
