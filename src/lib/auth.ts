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
  // NOTE: PrismaAdapter と Credentials プロバイダーの同時使用は問題を起こすため
  // adapter を削除し、jwt のみを使用。OAuth サインインは signIn callback で手動処理
  session: { strategy: "jwt" },
  secret: required("NEXTAUTH_SECRET"),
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

        if (!email || !password) {
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          return null;
        }

        const ok = await verifyPassword(password, user.passwordHash);

        if (!ok) {
          return null;
        }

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
        },
      },
      clientId: required("LINE_CLIENT_ID"),
      clientSecret: required("LINE_CLIENT_SECRET"),
      idToken: true,
      checks: ["pkce", "state"],
      profile(profile: any) {
        const id = profile.sub || profile.userId || profile.id;
        const name = profile.name || profile.display_name || profile.displayName || "LINE User";
        // LINE sometimes doesn't provide email - use fallback
        const email = profile.email || (id ? `${id}@line.local` : undefined);
        const image = profile.picture || profile.pictureUrl || null;

        return {
          id,
          name,
          email,
          image,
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
    async signIn({ user, account, profile }) {
      // Credentials プロバイダーの場合は何もしない（既存ユーザー）
      if (account?.provider === "credentials") {
        return true;
      }

      // OAuth プロバイダー（Google, LINE）の場合、DBにユーザーを作成/更新
      if (user.email) {
        try {
          await prisma.user.upsert({
            where: { email: user.email },
            update: {
              name: user.name,
              image: user.image,
            },
            create: {
              email: user.email,
              name: user.name,
              image: user.image,
            },
          });
        } catch (error) {
          console.error("[signIn callback] Error upserting user:", error);
          return false;
        }
      }

      return true;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return baseUrl;
    },
  },
  // 失敗の内容をログに残す（本番トラブルシュート用）
  logger: {
    error(code, metadata) {
      console.error("[next-auth:error]", code, JSON.stringify(metadata ?? ""));
    },
    warn(code) {
      console.warn("[next-auth:warn]", code);
    },
    debug(code, metadata) {
      console.log("[next-auth:debug]", code, JSON.stringify(metadata ?? ""));
    },
  },
  debug: process.env.NODE_ENV !== "production",
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
};
