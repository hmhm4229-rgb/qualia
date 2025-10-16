import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ items: [] });

  const url = new URL(req.url);
  const limit = Math.max(1, Math.min(50, Number(url.searchParams.get('limit') || '20')));

  const sessions = await prisma.mockSession.findMany({
    where: { userId: u.id },
    orderBy: { startedAt: 'desc' },
    take: limit,
    select: {
      id: true,
      qualificationCode: true,
      startedAt: true,
      endedAt: true,
      durationSec: true,
      scoreOverall: true
    }
  });

  if (!sessions.length) return NextResponse.json({ items: [] });

  const ids = sessions.map(s => s.id);
  const answers = await prisma.mockAnswer.findMany({
    where: { sessionId: { in: ids } },
    select: { sessionId: true, isCorrect: true, latencyMs: true }
  });

  const byId = new Map<string, { total: number; wrong: number; spentSec: number }>();
  for (const s of sessions) byId.set(s.id, { total: 0, wrong: 0, spentSec: 0 });
  for (const a of answers) {
    const row = byId.get(a.sessionId);
    if (!row) continue;
    row.total += 1;
    if (a.isCorrect === false) row.wrong += 1;
    row.spentSec += Math.max(0, Math.round((a.latencyMs ?? 0) / 1000));
  }

  const items = sessions.map(s => {
    const agg = byId.get(s.id)!;
    return {
      id: s.id,
      qualification: s.qualificationCode,
      startedAt: s.startedAt,
      endedAt: s.endedAt,
      durationSec: s.durationSec ?? null,
      scoreOverall: s.scoreOverall ?? null,
      answered: agg.total,
      wrong: agg.wrong,
      spentSec: agg.spentSec
    };
  });

  return NextResponse.json({ items });
}
