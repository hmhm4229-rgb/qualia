// pages/api/auth/[...nextauth].ts
import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// Next.js 14+ で Edge 実行を回避（OAuth は Node.js ランタイム必須）
export const runtime = "nodejs";

function required(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`Missing env: ${name}`);
  }
  return v;
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: required("GOOGLE_CLIENT_ID"),
      clientSecret: required("GOOGLE_CLIENT_SECRET"),
    }),
    // LINE is temporarily disabled until LINE_CLIENT_ID and LINE_CLIENT_SECRET are added to Production
    // {
    //   id: "line",
    //   name: "LINE",
    //   type: "oauth",
    //   wellKnown: "https://access.line.me/.well-known/openid-configuration",
    //   authorization: {
    //     params: {
    //       scope: "profile openid email"
    //     }
    //   },
    //   clientId: required("LINE_CLIENT_ID"),
    //   clientSecret: required("LINE_CLIENT_SECRET"),
    //   idToken: true,
    //   checks: ["pkce", "state"],
    //   profile(profile: any) {
    //     return {
    //       id: profile.sub,
    //       name: profile.name,
    //       email: profile.email,
    //       image: profile.picture,
    //     };
    //   },
    // } as any,
  ],
  secret: required("NEXTAUTH_SECRET"),
  // NEXTAUTH_URL は Vercel の環境変数だけでOK（コードに直書きしない）
};

export default NextAuth(authOptions);
