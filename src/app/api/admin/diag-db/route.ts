import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const ADMIN_SEED_SECRET = process.env.ADMIN_SEED_SECRET ?? "";
const json = (d: any, s = 200) => NextResponse.json(d, { status: s });

export async function POST(req: Request) {
  if (!ADMIN_SEED_SECRET) return json({ error: "ADMIN_SEED_SECRET missing" }, 500);
  if (req.headers.get("x-admin-seed-secret") !== ADMIN_SEED_SECRET) return json({ error: "Unauthorized" }, 401);

  const { email } = await req.json();
  const norm = String(email || "").toLowerCase().trim();

  // DB識別（マスク）
  let dbInfo: null | { host: string; db: string } = null;
  try {
    const u = new URL(process.env.DATABASE_URL || "");
    const mask = (s: string) => s.replace(/.(?=.{4})/g, "*");
    dbInfo = { host: mask(u.hostname || ""), db: mask((u.pathname || "").slice(1)) };
  } catch {}

  const user = norm ? await prisma.user.findUnique({ where: { email: norm } }).catch(() => null) : null;

  return json({
    ok: true,
    dbInfo,
    email: norm || null,
    exists: !!user,
    hasHash: !!user?.passwordHash,
    preview: user ? { id: user.id, email: user.email, name: user.name ?? null } : null,
  });
}
