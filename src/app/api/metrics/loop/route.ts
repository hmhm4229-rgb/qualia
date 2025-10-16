import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ count: 0 });
  const s = await prisma.userStat.upsert({
    where: { userId: u.id },
    update: {},
    create: { userId: u.id, loopCount: 0 },
  });
  return NextResponse.json({ count: s.loopCount || 0 });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ ok: false }, { status: 401 });
  const s = await prisma.userStat.upsert({
    where: { userId: u.id },
    update: { loopCount: { increment: 1 }, lastLoopAt: new Date() },
    create: { userId: u.id, loopCount: 1, lastLoopAt: new Date() },
  });
  return NextResponse.json({ ok: true, count: s.loopCount });
}

