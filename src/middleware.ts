import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// /signin と /api/auth/* は常に本番ドメインへ
export function middleware(req: NextRequest) {
  const host = req.headers.get("host") || "";
  const isAuthPath =
    req.nextUrl.pathname.startsWith("/signin") ||
    req.nextUrl.pathname.startsWith("/api/auth");

  // preview の vercel.app で開かれていたら、本番へ 308 Redirect
  if (isAuthPath && /\.vercel\.app$/.test(host)) {
    const url = new URL(req.nextUrl.toString());
    url.protocol = "https:";
    url.host = "app.qualia-learning.org";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/signin", "/api/auth/:path*"],
};
