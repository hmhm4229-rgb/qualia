import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ items: [] });
  const rows = await prisma.attempt.findMany({
    where: { userId: u.id },
    orderBy: { endedAt: 'desc' },
    take: 50,
  });
  return NextResponse.json({ items: rows });
}
