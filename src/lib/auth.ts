// src/lib/auth.ts
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "./prisma";
import { verifyPassword } from "./password";

function required(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`Missing env: ${name}`);
  }
  // 改行文字や余分な空白を削除
  return v.trim().replace(/[\r\n]/g, "");
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
  // Vercel のカスタムドメイン/プロキシ環境での URL 判定を安定化
  secret: required("NEXTAUTH_SECRET"),
  trustHost: true,
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production"
        ? "__Secure-next-auth.session-token"
        : "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    CredentialsProvider({
      name: "メールアドレスでログイン",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(creds) {
        const email = (creds?.email || "").toLowerCase().trim();
        const password = creds?.password || "";

        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          name: user.name ?? "",
          email: user.email ?? "",
          image: user.image ?? null
        };
      },
    }),
    GoogleProvider({
      clientId: required("GOOGLE_CLIENT_ID"),
      clientSecret: required("GOOGLE_CLIENT_SECRET"),
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile",
          // ★ redirect_uri を明示（Google コンソールのURIと一致させる）
          redirect_uri: `${process.env.NEXTAUTH_URL?.replace(/\/$/, "")}/api/auth/callback/google`,
        },
      },
    }),
    {
      id: "line",
      name: "LINE",
      type: "oauth",
      wellKnown: "https://access.line.me/.well-known/openid-configuration",
      authorization: {
        params: {
          scope: "profile openid email",
          // ★ redirect_uri を明示（LINE Developers の Callback と一致）
          redirect_uri: `${process.env.NEXTAUTH_URL?.replace(/\/$/, "")}/api/auth/callback/line`,
        },
      },
      clientId: required("LINE_CLIENT_ID"),
      clientSecret: required("LINE_CLIENT_SECRET"),
      idToken: true,
      checks: ["pkce", "state"],
      profile(profile: any) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
        };
      },
    } as any,
  ],
  callbacks: {
    async jwt({ token, user }) {
      // On signin, user object is provided by adapter
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: (token.sub ?? token.id) as string,
        name: (token.name as string | null) ?? session.user?.name ?? null,
        email: (token.email as string | null) ?? session.user?.email ?? null,
        image: (token.picture as string | null) ?? session.user?.image ?? null,
      };
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return baseUrl;
    },
  },
  events: {
    async signIn({ user, profile }) {
      // PrismaAdapter handles user creation/update automatically
      // This event is kept for potential future use (e.g., analytics)
      // Events should not return anything (void type)
    },
  },
  // 失敗の内容をログに残す（本番トラブルシュート用）
  logger: {
    error(code, metadata) {
      console.error("[next-auth:error]", code, metadata ?? "");
    },
    warn(code) {
      console.warn("[next-auth:warn]", code);
    },
    debug(code, metadata) {
      if (process.env.NEXTAUTH_DEBUG === "true") {
        console.log("[next-auth:debug]", code, metadata ?? "");
      }
    },
  },
  debug: process.env.NEXTAUTH_DEBUG === "true",
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
};
