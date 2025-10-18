// src/app/api/health/auth/route.ts
export const runtime = "nodejs";

export async function GET() {
  return Response.json({
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    present: {
      GOOGLE_CLIENT_ID: !!process.env.GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET: !!process.env.GOOGLE_CLIENT_SECRET,
      LINE_CLIENT_ID: !!process.env.LINE_CLIENT_ID,
      LINE_CLIENT_SECRET: !!process.env.LINE_CLIENT_SECRET,
      NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
    },
    hint: "loadedProviders が ['google','line'] になればOK",
  });
}
