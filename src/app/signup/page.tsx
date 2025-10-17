"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "登録に失敗しました");
        return;
      }

      // 登録成功後、サインインページにリダイレクト
      router.push("/signin?registered=true");
    } catch (err) {
      setError("登録に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-sm p-6 space-y-6 mt-12">
      <div>
        <h1 className="text-3xl font-bold">新規登録</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Qualiaアカウントを作成
        </p>
      </div>

      {error && (
        <div className="p-3 rounded bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            名前
          </label>
          <input
            type="text"
            className="w-full border rounded-lg p-3 dark:bg-gray-800 dark:border-gray-700"
            placeholder="山田太郎"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            メールアドレス
          </label>
          <input
            type="email"
            className="w-full border rounded-lg p-3 dark:bg-gray-800 dark:border-gray-700"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            パスワード
          </label>
          <input
            type="password"
            className="w-full border rounded-lg p-3 dark:bg-gray-800 dark:border-gray-700"
            placeholder="8文字以上"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 text-white py-3 font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "登録中..." : "登録"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        既にアカウントをお持ちの方は{" "}
        <a href="/signin" className="text-indigo-600 hover:underline">
          サインイン
        </a>
      </p>
    </main>
  );
}
