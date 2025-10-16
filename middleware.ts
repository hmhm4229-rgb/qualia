import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Rate limit: 60 requests per minute per identifier
const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(60, "1 m"),
  analytics: true,
  prefix: "rl:qualia"
});

function getIp(req: NextRequest): string {
  // Vercel など一部環境では実体として req.ip があるが型定義にない
  const ipFromAny = (req as any).ip as string | undefined;
  const ipFromReal = req.headers.get("x-real-ip") || undefined;
  const ipFromXff = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return ipFromAny ?? ipFromReal ?? ipFromXff ?? "unknown";
}

function withSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  return res;
}

export async function middleware(req: NextRequest) {
  const url = req.nextUrl;

  // API rate limiting
  if (url.pathname.startsWith("/api")) {
    const session = await auth();
    const identifier = (session?.user as any)?.id || getIp(req);
    const { success, limit, remaining, reset } = await ratelimit.limit(`api:${identifier}`);

    if (!success) {
      const res = NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      );
      res.headers.set("RateLimit-Limit", String(limit));
      res.headers.set("RateLimit-Remaining", String(remaining));
      res.headers.set("RateLimit-Reset", String(reset));
      res.headers.set("Retry-After", Math.max(1, Math.ceil((reset - Date.now()) / 1000)).toString());
      return res;
    }

    return NextResponse.next();
  }

  // Add security headers to all HTML responses
  const res = NextResponse.next();
  return withSecurityHeaders(res);
}

export const config = {
  matcher: [
    "/api/:path*",
    "/((?!.+\\.(?:ico|png|jpg|jpeg|svg|webp|css|js|map)$).*)"
  ]
};
