// src/components/auth/SignInButtons.tsx
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

type Props = { callbackUrl?: string };

export default function SignInButtons({ callbackUrl = "/dashboard" }: Props) {
  const [loading, setLoading] = useState<"google" | "line" | null>(null);

  const doSignIn = async (provider: "google" | "line") => {
    setLoading(provider);
    try {
      await signIn(provider, { callbackUrl });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="grid gap-3">
      {/* Google：背景白＋文字は必ず黒（! で強制） */}
      <button
        aria-label="Googleでサインイン"
        onClick={() => doSignIn("google")}
        disabled={loading !== null}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold !text-zinc-900 shadow-sm hover:shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-60"
      >
        {loading === "google" ? "Googleで処理中…" : "Googleでサインイン"}
      </button>

      {/* LINE：ブランド色＋白文字 */}
      <button
        aria-label="LINEでサインイン"
        onClick={() => doSignIn("line")}
        disabled={loading !== null}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#06C755] bg-[#06C755] px-4 py-2.5 text-sm font-semibold !text-white shadow-sm hover:shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06C755]/70 disabled:opacity-60"
      >
        {loading === "line" ? "LINEで処理中…" : "LINEでサインイン"}
      </button>
    </div>
  );
}
