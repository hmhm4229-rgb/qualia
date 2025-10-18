// src/app/api/debug/auth/route.ts
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

/**
 * デバッグエンドポイント: 環境変数とプロバイダー設定を確認
 * 本番環境: https://app.qualia-learning.org/api/debug/auth
 * ローカル: http://localhost:3000/api/debug/auth
 */
export async function GET() {
  const providers = (authOptions.providers || []).map((p: any) => ({
    id: p.id || p.options?.id || "unknown",
    name: p.name || p.options?.name || "unknown",
    type: p.type || "unknown",
  }));

  return NextResponse.json({
    env: {
      NEXTAUTH_URL: process.env.NEXTAUTH_URL ?? null,
      AUTH_URL: process.env.AUTH_URL ?? null,
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? "✓ set" : "✗ missing",
      AUTH_SECRET: process.env.AUTH_SECRET ? "✓ set" : "✗ missing",
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ? "✓ set" : "✗ missing",
      GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ? "✓ set" : "✗ missing",
      LINE_CLIENT_ID: process.env.LINE_CLIENT_ID ? "✓ set" : "✗ missing",
      LINE_CLIENT_SECRET: process.env.LINE_CLIENT_SECRET ? "✓ set" : "✗ missing",
      DATABASE_URL: process.env.DATABASE_URL ? "✓ set" : "✗ missing",
      NODE_ENV: process.env.NODE_ENV,
      VERCEL_ENV: process.env.VERCEL_ENV ?? "not-vercel",
    },
    loadedProviders: providers,
    adapterEnabled: !!authOptions.adapter,
    sessionStrategy: authOptions.session?.strategy || "default",
    debug: authOptions.debug ?? false,
  });
}
