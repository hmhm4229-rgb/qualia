// TEMPORARY TEST ENDPOINT - REMOVE AFTER DEBUGGING
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";

const SECRET = "8841bfe51152d8ea3e6e18ca03fc19e683b0cfa25eac6f470c6bcf9adf640a60";

export async function POST(req: Request) {
  const auth = req.headers.get("x-secret");
  if (auth !== SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { email, password } = await req.json();
  const norm = String(email || "").toLowerCase().trim();

  const user = await prisma.user.findUnique({ where: { email: norm } });

  if (!user) {
    return NextResponse.json({ error: "User not found" });
  }

  const hasHash = !!user.passwordHash;
  let verified = null;

  if (password && user.passwordHash) {
    verified = await verifyPassword(password, user.passwordHash);
  }

  return NextResponse.json({
    ok: true,
    email: user.email,
    userId: user.id,
    hasHash,
    verified,
  });
}
