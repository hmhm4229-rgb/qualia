"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import haptics from "@/lib/haptics";

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "プロバイダへの接続に失敗しました",
  OAuthCallback: "認証に失敗しました",
  OAuthAccountNotLinked: "このメールアドレスは別の方法で登録されています",
  Callback: "認証エラーが発生しました",
  CredentialsSignin: "メールアドレスまたはパスワードが正しくありません",
  Default: "サインインに失敗しました",
};

export default function SignInPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const errorKey = searchParams.get("error");
  const errorMessage = errorKey ? ERROR_MESSAGES[errorKey] || ERROR_MESSAGES.Default : "";

  const handleEmailSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    haptics.formSubmit();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      haptics.formError();
      setError(ERROR_MESSAGES.CredentialsSignin);
      setLoading(false);
    } else if (result?.ok) {
      haptics.formSuccess();
      router.push("/dashboard");
    }
  };

  const handleOAuth = (provider: "google" | "line") => {
    haptics.buttonClick();
    signIn(provider, { callbackUrl: "/dashboard" });
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 px-4 py-8">
      <div className="w-full max-w-md animate-fade-in">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              ようこそ
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              サインインして学習を続けましょう
            </p>
          </div>

          {/* Error Message */}
          {(error || errorMessage) && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg animate-shake">
              <p className="text-sm text-red-800 dark:text-red-200">
                {error || errorMessage}
              </p>
            </div>
          )}

          {/* Email/Password Form */}
          <form onSubmit={handleEmailSignin} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                メールアドレス
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                autoComplete="email"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600
                  bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                  placeholder-slate-400 dark:placeholder-slate-500
                  focus:ring-2 focus:ring-ring focus:border-transparent
                  disabled:opacity-50 disabled:cursor-not-allowed
                  transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                パスワード
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="current-password"
                  className="w-full px-4 py-3 pr-12 rounded-lg border border-slate-300 dark:border-slate-600
                    bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                    placeholder-slate-400 dark:placeholder-slate-500
                    focus:ring-2 focus:ring-ring focus:border-transparent
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示"}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80
                text-white font-semibold rounded-lg
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200 shadow-sm hover:shadow-md
                focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  ログイン中...
                </span>
              ) : (
                "ログイン"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300 dark:border-slate-600" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                または
              </span>
            </div>
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleOAuth("google")}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3
                bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600
                rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 hover:shadow-md
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200 shadow-sm font-medium text-slate-700 dark:text-slate-200"
            >
              <GoogleIcon />
              <span>Google でサインイン</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth("line")}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3
                bg-[#06C755] hover:bg-[#05B04A] active:bg-[#049A3E]
                text-white rounded-lg hover:shadow-md
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200 shadow-sm font-medium"
            >
              <LineIcon />
              <span>LINE でサインイン</span>
            </button>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            サインインすることで、
            <a href="/terms" className="underline hover:text-slate-700 dark:hover:text-slate-300 transition-colors">利用規約</a>
            および
            <a href="/privacy" className="underline hover:text-slate-700 dark:hover:text-slate-300 transition-colors">プライバシーポリシー</a>
            に同意したものとみなします。
          </p>
        </div>

        {/* Signup hint */}
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          アカウントをお持ちでない方は、
          <span className="font-semibold text-slate-700 dark:text-slate-300">Google または LINE</span>
          でサインインすると自動で作成されます。
        </p>
      </div>
    </main>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.72 1.22 9.23 3.6l6.9-6.9C35.9 2.1 30.4 0 24 0 14.62 0 6.51 5.38 2.56 13.22l8.04 6.24C12.54 13 17.78 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.5 24c0-1.64-.15-3.2-.44-4.7H24v9.1h12.7c-.55 2.96-2.2 5.47-4.7 7.17l7.2 5.6C43.95 37.54 46.5 31.25 46.5 24z"/>
      <path fill="#FBBC05" d="M10.6 19.46l-8.04-6.24C.92 16.05 0 19.92 0 24c0 4.02.9 7.83 2.53 11.23l8.07-6.28A14.46 14.46 0 0 1 9.5 24c0-1.57.4-3.05 1.1-4.54z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.14 15.9-5.83l-7.2-5.6c-2 1.35-4.58 2.15-8.7 2.15-6.22 0-11.46-3.5-13.4-8.46l-8.07 6.28C6.5 42.62 14.62 48 24 48z"/>
      <path fill="none" d="M0 0h48v48H0z"/>
    </svg>
  );
}

function LineIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path fill="currentColor" d="M24 6C13.5 6 5 12.9 5 21c0 6 3.9 11.1 9.8 13.6-.3 1.1-1.1 3.9-1.3 4.5-.2.7.2.7.4.7.2 0 .3 0 4.6-3 1.9.5 3.9.8 5.9.8 10.5 0 19-6.9 19-15S34.5 6 24 6zm-8 10h3v9h-3v-9zm6 0h3v9h-3v-9zm6 0h3v6h3v3h-6v-9z"/>
    </svg>
  );
}



