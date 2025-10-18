// src/app/api/health/auth/route.ts
export const runtime = "nodejs";

export async function GET() {
  return Response.json({
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    AUTH_URL: process.env.AUTH_URL,
    present: {
      GOOGLE_CLIENT_ID: !!process.env.GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET: !!process.env.GOOGLE_CLIENT_SECRET,
      LINE_CLIENT_ID: !!process.env.LINE_CLIENT_ID,
      LINE_CLIENT_SECRET: !!process.env.LINE_CLIENT_SECRET,
      NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
      AUTH_SECRET: !!process.env.AUTH_SECRET,
    },
    resolvedSecret: process.env.NEXTAUTH_SECRET
      ? "NEXTAUTH_SECRET"
      : process.env.AUTH_SECRET
        ? "AUTH_SECRET"
        : null,
    hint: "loadedProviders ‚ŸE['google','line'] ‚É‚È‚ê?EOK",
  });
}
