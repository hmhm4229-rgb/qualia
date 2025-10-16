import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  const url = new URL(req.url);
  const days = Math.max(7, Math.min(60, Number(url.searchParams.get('days')) || 14));

  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date(end);
  start.setDate(end.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);

  let answers: { createdAt: Date; isCorrect: boolean }[] = [];
  if (u) {
    answers = await prisma.drillAnswer.findMany({
      where: { userId: u.id, createdAt: { gte: start, lte: end } },
      select: { createdAt: true, isCorrect: true },
    });
  }

  const map = new Map<string, { count: number; correct: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    map.set(key, { count: 0, correct: 0 });
  }
  for (const a of answers) {
    const d = new Date(a.createdAt);
    d.setHours(0, 0, 0, 0);
    const key = d.toISOString().slice(0, 10);
    const row = map.get(key);
    if (row) {
      row.count += 1;
      if (a.isCorrect) row.correct += 1;
    }
  }

  const series = Array.from(map.entries()).map(([date, v]) => ({
    date,
    count: v.count,
    acc: v.count ? Math.round((v.correct / v.count) * 100) : 0,
  }));

  return NextResponse.json({ series });
}

