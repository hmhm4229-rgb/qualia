// pages/api/_health/auth.ts
import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  const bool = (v: any) => (v ? true : false);

  res.status(200).json({
    runtime: "nodejs",
    NEXTAUTH_URL: process.env.NEXTAUTH_URL || null,
    AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST || null,
    present: {
      GOOGLE_CLIENT_ID: bool(process.env.GOOGLE_CLIENT_ID),
      GOOGLE_CLIENT_SECRET: bool(process.env.GOOGLE_CLIENT_SECRET),
      LINE_CLIENT_ID: bool(process.env.LINE_CLIENT_ID),
      LINE_CLIENT_SECRET: bool(process.env.LINE_CLIENT_SECRET),
      NEXTAUTH_SECRET: bool(process.env.NEXTAUTH_SECRET),
    },
    tryLinks: {
      signInGoogle: "/api/auth/signin/google?callbackUrl=/dashboard",
      signInLine: "/api/auth/signin/line?callbackUrl=/dashboard",
    },
  });
}
