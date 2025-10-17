// src/app/(auth)/signin/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import SignInButtons from "@/components/auth/SignInButtons";

export const metadata = { title: "サインイン | Qualia" };

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "プロバイダへの接続に失敗しました。時間をおいて再試行してください。",
  OAuthCallback: "プロバイダからの応答で問題が発生しました。もう一度お試しください。",
  OAuthAccountNotLinked: "このメールは他のログイン方法で登録済みです。同じ方法でログインしてください。",
  EmailCreateAccount: "メールアドレスの作成に失敗しました。",
  CallbackRouteError: "サインインに失敗しました。",
  AccessDenied: "アクセスが拒否されました。",
  Configuration: "サーバー設定エラーです。管理者に連絡してください。",
  Verification: "確認リンクの有効期限が切れています。やり直してください。",
  Default: "サインインに失敗しました。再度お試しください。",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  const errKey = (Array.isArray(searchParams?.error) ? searchParams?.error[0] : searchParams?.error) as
    | string
    | undefined;
  const message = (errKey && (ERROR_MESSAGES[errKey] ?? ERROR_MESSAGES.Default)) || null;

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 shadow-lg">
        <h1 className="text-2xl font-bold tracking-tight">サインイン</h1>
        <p className="mt-1 text-sm text-zinc-400">お好きな方法でログインしてください</p>

        {message && (
          <div role="alert" className="mt-4 rounded-xl border border-red-800 bg-red-950/50 px-3 py-2 text-sm text-red-300">
            {message}
          </div>
        )}

        <div className="mt-6">
          <SignInButtons callbackUrl="/dashboard" />
        </div>

        <p className="mt-6 text-xs text-zinc-500">
          ログインで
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
