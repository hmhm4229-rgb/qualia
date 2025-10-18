// src/app/(auth)/signin/page.tsx
"use client";

import React, { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "プロバイダへの接続に失敗しました。時間をおいて再試行してください。",
  OAuthCallback: "プロバイダからの応答で問題が発生しました。もう一度お試しください。",
  OAuthAccountNotLinked: "このメールアドレスは別のログイン方法で登録されています。メール/パスワードでログイン後に連携してください。",
  EmailCreateAccount: "メールアドレスの作成に失敗しました。",
  CallbackRouteError: "サインインに失敗しました。",
  Callback: "プロバイダからの応答でエラーが発生しました。しばらく待って再試行してください。",
  AccessDenied: "アクセスが拒否されました。権限またはスコープを確認してください。",
  Configuration: "プロバイダ設定エラーです。管理者に連絡してください（Google/LINEの環境変数やリダイレクトURL）。",
  Verification: "確認リンクの有効期限が切れています。やり直してください。",
  CredentialsSignin: "メールアドレスまたはパスワードが正しくありません。",
  Default: "サインインに失敗しました。再度お試しください。",
};

export default function SignInPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diag, setDiag] = useState<string>("");

  const errKey = searchParams.get("error");
  const provider = searchParams.get("provider");
  const errDesc = searchParams.get("error_description");

  // NextAuth の error クエリを人間可読に変換
  let urlMessage = errKey ? ERROR_MESSAGES[errKey] ?? ERROR_MESSAGES.Default : null;
  if (urlMessage && errDesc) {
    urlMessage = `${urlMessage}  詳細: ${decodeURIComponent(errDesc)}`;
  }

  const debug =
    provider || errKey || errDesc
      ? `[debug] provider=${provider ?? "-"}  error=${errKey ?? "-"}  desc=${errDesc ?? "-"}`
      : null;

  // ❶ 本番ドメインを最優先で採用（プレビューで開かれても常に本番へ）
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://app.qualia-learning.org")
    .trim()
    .replace(/[\r\n]/g, "")
    .replace(/\/$/, "");
  const origin = site; // ← window.location.origin よりも常に本番を優先

  const rawCb = (searchParams.get("from") || "/dashboard").trim().replace(/[\r\n]/g, "");
  const callbackUrl =
    rawCb.startsWith("http://") || rawCb.startsWith("https://")
      ? rawCb
      : origin + (rawCb.startsWith("/") ? rawCb : "/" + rawCb);

  // ❷ プレビューURLで /signin を開いた場合は、本番ドメインの /signin に自動遷移
  if (typeof window !== "undefined" && window.location.origin !== origin) {
    const url = new URL("/signin", origin);
    if (searchParams.get("callbackUrl")) {
      url.searchParams.set("callbackUrl", callbackUrl);
    }
    // 1回限りの正規化
    window.location.replace(url.toString());
  }

  // 送信先URLを事前生成（フォーム/JS/アンカーの三重送信用）
  const googleUrl = `${origin}/api/auth/signin/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  const lineUrl = `${origin}/api/auth/signin/line?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  // ---- 追加: 強制開始 & 診断 ----
  async function forceStart(url: string, provider: "google" | "line") {
    try {
      setDiag(`starting ${provider}...`);
      // 1) まず fetch で 302 先を取得（自動フォロー禁止）
      const res = await fetch(url, { redirect: "manual", credentials: "include" } as RequestInit);
      const loc = res.headers.get("location");
      setDiag(`res ${res.status} ${loc ?? ""}`);
      // 2) Location があればそこへ遷移（通常フローが詰まっても必ず進む）
      if (loc) {
        window.location.assign(loc);
        return;
      }
      // 3) フォールバックでそのまま遷移
      window.location.assign(url);
    } catch (e: any) {
      setDiag(`error: ${e?.message ?? e}`);
      // 最後の最後はフォーム送信と同等のナビゲーション
      try { window.location.href = url; } catch {}
    }
  }

  // Redirect to dashboard if already logged in
  if (status === "authenticated") {
    router.push("/dashboard");
    return null;
  }

  // Email/Password signin handler
  const handleEmailSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(ERROR_MESSAGES.CredentialsSignin);
      } else if (result?.ok) {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(ERROR_MESSAGES.Default);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 shadow-lg relative z-[10001] pointer-events-auto">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">サインイン</h1>
        <p className="mt-1 text-sm text-zinc-400">お好きな方法でログインしてください</p>

        {(urlMessage || error || debug) && (
          <div className="mt-4 space-y-2">
            {(urlMessage || error) && (
              <div role="alert" className="rounded-xl border border-red-800 bg-red-950/50 px-3 py-2 text-sm text-red-300">
                {urlMessage || error}
              </div>
            )}
            {debug && (
              <div className="rounded-xl border border-amber-800 bg-amber-950/40 px-3 py-2 text-xs font-mono text-amber-200">
                {debug}
              </div>
            )}
          </div>
        )}

        {/* Email/Password Login Form */}
        <form onSubmit={handleEmailSignin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
              メールアドレス
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="your@email.com"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
              パスワード
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "ログイン中..." : "ログイン"}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-zinc-900 px-2 text-zinc-400">または</span>
          </div>
        </div>

        {/* OAuth Buttons */}
        <div className="space-y-3">
          {/* Google：フォーム + onClick フォールバック + 生アンカー */}
          <form action={googleUrl} method="GET" className="contents">
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <button
              type="submit"
              onClick={(e) => { e.preventDefault(); forceStart(googleUrl, "google"); }}
              className="w-full rounded-lg py-2 font-semibold bg-white text-black hover:opacity-90 flex items-center justify-center gap-3 relative z-[999] pointer-events-auto select-none cursor-pointer"
              aria-label="Googleでサインイン"
            >
              <GoogleIcon className="h-5 w-5" />
              <span>Google でサインイン</span>
            </button>
          </form>
          <a
            href={googleUrl}
            onClick={(e) => { e.preventDefault(); forceStart(googleUrl, "google"); }}
            className="block text-center text-sm underline text-neutral-300"
            data-test="google-fallback-link"
          >クリックできない場合は こちら（Google）</a>

          {/* LINE：フォーム + onClick フォールバック + 生アンカー */}
          <form action={lineUrl} method="GET" className="contents">
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <button
              type="submit"
              onClick={(e) => { e.preventDefault(); forceStart(lineUrl, "line"); }}
              className="w-full rounded-lg py-2 font-semibold text-white hover:opacity-90 flex items-center justify-center gap-3 bg-[#06C755] relative z-[999] pointer-events-auto select-none cursor-pointer"
              style={{ backgroundColor: "#06C755" }}
              aria-label="LINEでサインイン"
            >
              <LineIcon className="h-5 w-5" />
              <span>LINE でサインイン</span>
            </button>
          </form>
          <a
            href={lineUrl}
            onClick={(e) => { e.preventDefault(); forceStart(lineUrl, "line"); }}
            className="block text-center text-sm underline text-neutral-300"
            data-test="line-fallback-link"
          >クリックできない場合は こちら（LINE）</a>

          {/* 画面下に診断ログを常時表示 */}
          {diag && (
            <div className="mt-2 text-xs text-center text-amber-300" data-test="signin-diag">{diag}</div>
          )}
        </div>

        <noscript>
          <p className="mt-3 text-xs text-zinc-400">
            JavaScript が無効です。
            <a className="underline ml-1" href="/api/auth/signin/google?callbackUrl=%2Fdashboard">
              Googleでサインイン
            </a>{" "}
            /{" "}
            <a className="underline" href="/api/auth/signin/line?callbackUrl=%2Fdashboard">
              LINEでサインイン
            </a>
          </p>
        </noscript>

        <p className="mt-4 text-xs text-zinc-400">
          アカウントをお持ちでない方は、
          <span className="font-medium text-zinc-300">Google または LINE でサインインすると自動で作成</span>
          されます。
        </p>

        <p className="mt-6 text-xs text-zinc-500">
          ログインで{" "}
          <a className="underline underline-offset-2 hover:opacity-80" href="/terms" target="_blank" rel="noreferrer">
            利用規約
          </a>
          ・
          <a className="underline underline-offset-2 hover:opacity-80" href="/privacy" target="_blank" rel="noreferrer">
            プライバシーポリシー
          </a>
          に同意したものとみなします。
        </p>
      </div>
    </main>
  );
}

// Icon components (inline, no dependencies)
function GoogleIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.72 1.22 9.23 3.6l6.9-6.9C35.9 2.1 30.4 0 24 0 14.62 0 6.51 5.38 2.56 13.22l8.04 6.24C12.54 13 17.78 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.5 24c0-1.64-.15-3.2-.44-4.7H24v9.1h12.7c-.55 2.96-2.2 5.47-4.7 7.17l7.2 5.6C43.95 37.54 46.5 31.25 46.5 24z"/>
      <path fill="#FBBC05" d="M10.6 19.46l-8.04-6.24C.92 16.05 0 19.92 0 24c0 4.02.9 7.83 2.53 11.23l8.07-6.28A14.46 14.46 0 0 1 9.5 24c0-1.57.4-3.05 1.1-4.54z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.14 15.9-5.83l-7.2-5.6c-2 1.35-4.58 2.15-8.7 2.15-6.22 0-11.46-3.5-13.4-8.46l-8.07 6.28C6.5 42.62 14.62 48 24 48z"/>
      <path fill="none" d="M0 0h48v48H0z"/>
    </svg>
  );
}

function LineIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="currentColor" d="M24 6C13.5 6 5 12.9 5 21c0 6 3.9 11.1 9.8 13.6-.3 1.1-1.1 3.9-1.3 4.5-.2.7.2.7.4.7.2 0 .3 0 4.6-3 1.9.5 3.9.8 5.9.8 10.5 0 19-6.9 19-15S34.5 6 24 6zm-8 10h3v9h-3v-9zm6 0h3v9h-3v-9zm6 0h3v6h3v3h-6v-9z"/>
    </svg>
  );
}
