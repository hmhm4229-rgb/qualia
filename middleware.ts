// middleware.ts --- 全置換版（安全ガード）
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * 公開パス: ミドルウェア適用しない
 * - Next.js 内部 (_next/*, static/*, favicon 等)
 * - 認証API/サインイン画面
 * - ヘルスチェック/公開ページ
 */
const PUBLIC_PATHS = [
  "/",
  "/signin",
  "/healthz",
  "/api/auth",        // NextAuth
  "/api/public",      // 任意の公開APIがあれば
];

function isPublic(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/assets")
  ) return true;

  // /api/auth/* は常に許可
  if (pathname.startsWith("/api/auth")) return true;

  // 宣言的な公開ページ
  return PUBLIC_PATHS.includes(pathname);
}

/**
 * 例) 認可を掛けたいのは /dashboard /drill /mock /history など。
 * それ以外は素通し（無限リダイレクトを回避）
 */
function needsAuth(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const protectedPrefixes = ["/dashboard", "/drill", "/mock", "/history"];
  return protectedPrefixes.some((p) => pathname.startsWith(p));
}

export async function middleware(req: NextRequest) {
  // 完全除外
  if (isPublic(req)) return NextResponse.next();

  // 保護対象のみ軽いチェック（ここでは Cookie の存在のみ例示）
  if (needsAuth(req)) {
    const hasSession =
      req.cookies.get("next-auth.session-token") ||
      req.cookies.get("__Secure-next-auth.session-token");

    if (!hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/signin";
      url.searchParams.set("from", req.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

// matcher は広げすぎず、デフォルトに任せる or 最小限に
export const config = {
  // /api/auth/* を明示除外（OAuth遷移を確実に通す）
  matcher: ["/((?!_next|static|favicon.ico|api/auth).*)"],
};
