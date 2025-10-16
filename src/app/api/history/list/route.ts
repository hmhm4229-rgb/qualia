import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { getLongCacheHeaders } from '@/lib/cacheHeaders';

export async function GET(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const cursor = url.searchParams.get('cursor') || undefined;
  const take = Math.min(50, Math.max(10, Number(url.searchParams.get('take') || 20)));

  const rows = await prisma.attempt.findMany({
    where: { userId: user.id },
    orderBy: { startedAt: 'desc' },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {})
  });

  const next = rows.length > take ? rows[rows.length - 1].id : null;
  const items = rows.slice(0, take).map(row => ({
    id: row.id,
    kind: row.kind,
    qualificationCode: row.qualificationCode,
    scoreOverall: row.scoreOverall,
    startedAt: row.startedAt.toISOString(),
    endedAt: row.endedAt?.toISOString() || null,
  }));

  return NextResponse.json(
    { items, nextCursor: next },
    { headers: getLongCacheHeaders() }
  );
}
