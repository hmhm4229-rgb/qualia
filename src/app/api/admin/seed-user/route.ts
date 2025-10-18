// app/api/admin/seed-user/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 環境変数にセットしておく（後述）。この値と一致しない限り動きません。
const ADMIN_SEED_SECRET = process.env.ADMIN_SEED_SECRET ?? "";

function json(data: any, status = 200) {
  return NextResponse.json(data, { status });
}

export async function POST(req: Request) {
  try {
    if (!ADMIN_SEED_SECRET) {
      return json({ error: "Server not configured (ADMIN_SEED_SECRET missing)" }, 500);
    }

    const header = req.headers.get("x-admin-seed-secret");
    if (header !== ADMIN_SEED_SECRET) return json({ error: "Unauthorized" }, 401);

    const { email, password, name } = await req.json();

    if (!email || !password) return json({ error: "email & password required" }, 400);

    const hash = await bcrypt.hash(password, 10);

    // User.email の一意制約前提。passwordHash カラムが無い場合は後述の「1-補足」を参照
    const user = await prisma.user.upsert({
      where: { email: String(email).toLowerCase().trim() },
      update: { passwordHash: hash, name: name ?? undefined },
      create: {
        email: String(email).toLowerCase().trim(),
        name: name ?? null,
        passwordHash: hash,
      },
      select: { id: true, email: true, name: true },
    });

    return json({ ok: true, user });
  } catch (e: any) {
    console.error(e);
    return json({ error: "seed failed" }, 500);
  }
}
