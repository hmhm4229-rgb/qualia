// Simplified auth.ts - remove PrismaAdapter, add signIn callback
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import { verifyPassword } from "./password";

interface LINEProfile {
  sub?: string;
  userId?: string;
  id?: string;
  name?: string;
  display_name?: string;
  displayName?: string;
  email?: string;
  picture?: string;
  pictureUrl?: string;
}

function required(name: string, ...fallbacks: string[]): string {
  const candidates = [name, ...fallbacks];
  for (const key of candidates) {
    const value = process.env[key];
    if (value && value.trim()) {
      return value.trim().replace(/[\r\n]/g, "");
    }
  }
  throw new Error(`Missing env: ${candidates.join(" or ")}`);
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  secret: required("NEXTAUTH_SECRET", "AUTH_SECRET"),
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
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(creds) {
        const email = (creds?.email || "").toLowerCase().trim();
        const password = creds?.password || "";

        if (process.env.NODE_ENV !== "production") {
          console.log("[authorize] Attempt for:", email);
        }

        if (!email || !password) {
          if (process.env.NODE_ENV !== "production") {
            console.log("[authorize] Missing credentials");
          }
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });

        if (process.env.NODE_ENV !== "production") {
          console.log("[authorize] User found:", !!user, "hasHash:", !!user?.passwordHash);
        }

        if (!user || !user.passwordHash) {
          if (process.env.NODE_ENV !== "production") {
            console.log("[authorize] User not found or no hash");
          }
          return null;
        }

        const ok = await verifyPassword(password, user.passwordHash);

        if (process.env.NODE_ENV !== "production") {
          console.log("[authorize] Password check:", ok);
        }

        if (!ok) {
          if (process.env.NODE_ENV !== "production") {
            console.log("[authorize] Password mismatch");
          }
          return null;
        }

        if (process.env.NODE_ENV !== "production") {
          console.log("[authorize] SUCCESS for user:", user.id);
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
      authorization: { params: { scope: "profile openid email" } },
      clientId: required("LINE_CLIENT_ID"),
      clientSecret: required("LINE_CLIENT_SECRET"),
      idToken: true,
      checks: ["pkce", "state"],
      profile(profile: LINEProfile) {
        const id = profile.sub || profile.userId || profile.id;
        const name = profile.name || profile.display_name || profile.displayName || "LINE User";
        const email = profile.email || (id ? `${id}@line.local` : undefined);
        const image = profile.picture || profile.pictureUrl || null;
        return { id, name, email, image };
      },
    },
  ],
  callbacks: {
    async jwt({ token, user }) {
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
    async signIn({ user, account }) {
      if (account?.provider === "credentials") return true;
      if (user.email) {
        try {
          await prisma.user.upsert({
            where: { email: user.email },
            update: { name: user.name, image: user.image },
            create: { email: user.email, name: user.name, image: user.image },
          });
        } catch (error) {
          console.error("[signIn]", error);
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

