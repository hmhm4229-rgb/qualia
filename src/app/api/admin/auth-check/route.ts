import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const ADMIN_SEED_SECRET = process.env.ADMIN_SEED_SECRET ?? "";
const json = (d: any, s = 200) => NextResponse.json(d, { status: s });

export async function POST(req: Request) {
  if (!ADMIN_SEED_SECRET) return json({ error: "ADMIN_SEED_SECRET missing" }, 500);
  if (req.headers.get("x-admin-seed-secret") !== ADMIN_SEED_SECRET) return json({ error: "Unauthorized" }, 401);

  const { email, password, fix } = await req.json();
  if (!email) return json({ error: "email required" }, 400);
  const norm = String(email).toLowerCase().trim();

  const user = await prisma.user.findUnique({ where: { email: norm } }).catch(() => null);
  const exists = !!user;
  const hasHash = !!user?.passwordHash;

  let compare: boolean | null = null;
  if (password && hasHash) {
    try {
      compare = await bcrypt.compare(String(password), String(user!.passwordHash));
    } catch {
      compare = false;
    }
  }

  let fixed = false;
  if (fix && password) {
    const hash = await bcrypt.hash(String(password), 10);
    await prisma.user.upsert({
      where: { email: norm },
      update: { passwordHash: hash },
      create: { email: norm, passwordHash: hash, name: "Tester" },
    });
    fixed = true;
  }

  return json({ ok: true, email: norm, exists, hasHash, compare, fixed });
}
