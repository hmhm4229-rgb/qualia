// src/app/api/admin/auth-check/route.ts
export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";

type ReqBody = {
  email?: string;
  password?: string;
  fix?: boolean;
};

export async function POST(req: Request) {
  const secret = (req.headers.get("x-admin-seed-secret") || "").trim();
  const expected = (process.env.ADMIN_SEED_SECRET || "").trim();
  if (!expected || secret !== expected) {
    return new Response("Unauthorized", { status: 401 });
  }

  let body: ReqBody;
  try {
    body = (await req.json()) as ReqBody;
  } catch (e) {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const email = (body.email || "").toLowerCase().trim();
  const password = body.password || "";
  const fix = !!body.fix;

  if (!email) {
    return Response.json({ ok: false, error: "missing_email" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const exists = !!user;
  const hasHash = !!user?.passwordHash;
  let compare: boolean | null = null;

  if (user?.passwordHash && password) {
    compare = await verifyPassword(password, user.passwordHash);
  }

  let fixed = false;
  let userId = user?.id || null;

  if (fix && password) {
    const hashed = await hashPassword(password);
    const up = await prisma.user.upsert({
      where: { email },
      update: { passwordHash: hashed },
      create: { email, passwordHash: hashed, name: email.split("@")[0] },
    });
    fixed = true;
    userId = up.id;
  }

  return Response.json({ ok: true, exists, hasHash, compare, fixed, userId });
}

