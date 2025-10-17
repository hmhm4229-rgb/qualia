import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/hash";
import { z } from "zod";

// Validate required environment variables
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const LINE_CLIENT_ID = process.env.LINE_CLIENT_ID || "";
const LINE_CLIENT_SECRET = process.env.LINE_CLIENT_SECRET || "";

// Always log credential status on startup
console.log("[NextAuth] OAuth Credentials Status:");
console.log("  GOOGLE_CLIENT_ID:", GOOGLE_CLIENT_ID ? `✓ Set (${GOOGLE_CLIENT_ID.length} chars, starts: ${GOOGLE_CLIENT_ID.substring(0, 10)}...)` : "✗ MISSING");
console.log("  GOOGLE_CLIENT_SECRET:", GOOGLE_CLIENT_SECRET ? `✓ Set (${GOOGLE_CLIENT_SECRET.length} chars)` : "✗ MISSING");
console.log("  LINE_CLIENT_ID:", LINE_CLIENT_ID ? `✓ Set (${LINE_CLIENT_ID.length} chars)` : "✗ MISSING");
console.log("  LINE_CLIENT_SECRET:", LINE_CLIENT_SECRET ? `✓ Set (${LINE_CLIENT_SECRET.length} chars)` : "✗ MISSING");
console.log("  NEXTAUTH_URL:", process.env.NEXTAUTH_URL || "✗ MISSING");
console.log("  NEXTAUTH_SECRET:", process.env.NEXTAUTH_SECRET ? `✓ Set (${process.env.NEXTAUTH_SECRET.length} chars)` : "✗ MISSING");

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  console.error("[NextAuth] ⚠️  Google OAuth will not work - credentials missing");
}

if (!LINE_CLIENT_ID || !LINE_CLIENT_SECRET) {
  console.error("[NextAuth] ⚠️  LINE OAuth will not work - credentials missing");
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt", // JWT for OAuth compatibility
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user?.passwordHash) return null;

        const ok = await verifyPassword(password, user.passwordHash);
        return ok ? {
          id: user.id,
          name: user.name ?? undefined,
          email: user.email ?? undefined
        } : null;
      },
    }),
    GoogleProvider({
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
    {
      id: "line",
      name: "LINE",
      type: "oauth",
      wellKnown: "https://access.line.me/.well-known/openid-configuration",
      authorization: {
        params: {
          scope: "profile openid email"
        }
      },
      clientId: LINE_CLIENT_ID,
      clientSecret: LINE_CLIENT_SECRET,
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
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        // Add role to session
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { role: true }
        });
        if (dbUser) {
          (session.user as any).role = dbUser.role;
        }
      }
      return session;
    },
  },
  debug: true,
};

export default NextAuth(authOptions);
