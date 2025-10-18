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
  return v;
}

export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(prisma) as any, // Disabled for production: Vercel doesn't support SQLite
  session: { strategy: "jwt" },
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
    async jwt({ token, user, account, profile }) {
      if (user) {
        // When adapter is disabled, user.id is the OAuth provider's sub/id
        // For JWT-only sessions, use the OAuth provider's ID directly
        token.id = user.id;
        token.name = user.name ?? token.name ?? null;
        token.email = user.email ?? token.email ?? null;
        token.picture = user.image ?? token.picture ?? null;
      }

      // If no user.id, use account.providerAccountId (first signin)
      if (!token.id && account) {
        token.id = account.providerAccountId;
      }

      // LINE doesn't always return email
      if (!token.email && profile && typeof (profile as any).email === "string") {
        token.email = (profile as any).email;
      }
      if (!token.name && profile) {
        const p = profile as any;
        token.name = p.name ?? p.displayName ?? token.name ?? null;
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
      // Skip database updates in production (SQLite not supported on Vercel)
      if (process.env.NODE_ENV === "production") return;

      try {
        const data: { name?: string | null; email?: string | null } = {};
        const p = (profile ?? {}) as any;

        if (!user.name && (p.name || p.displayName)) {
          data.name = p.name ?? p.displayName ?? null;
        }
        if (!user.email && typeof p.email === "string") {
          data.email = p.email;
        }

        if (Object.keys(data).length > 0) {
          await prisma.user.update({ where: { id: user.id }, data });
        }
      } catch {
        // Non-critical - can be collected during onboarding
      }
    },
  },
  debug: process.env.NEXTAUTH_DEBUG === "true",
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
};
