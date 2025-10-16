import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authn";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ ok: false }, { status: 401 });

  await prisma.user.update({
    where: { id: u.id },
    data: { notificationLastSeenAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
