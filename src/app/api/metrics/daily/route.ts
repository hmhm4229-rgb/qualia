import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { nowJST, startOfDayJST, endOfDayJST, ymdJST, addDaysJST } from '@/lib/jst';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const days = Math.max(1, Math.min(60, Number(url.searchParams.get('days') || '14')));

  const end = endOfDayJST(nowJST());
  const start = startOfDayJST(addDaysJST(end, -(days - 1)));

  // 該当期間の回答を取得
  const rows = await prisma.drillAnswer.findMany({
    where: { userId: u.id, createdAt: { gte: start, lte: end } },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' }
  });

  // 1日単位に集計（JST）
  const map = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = ymdJST(addDaysJST(start, i));
    map.set(d, 0);
  }
  for (const r of rows) {
    const d = ymdJST(new Date(r.createdAt));
    if (map.has(d)) map.set(d, (map.get(d) || 0) + 1);
  }
  const perDay = Array.from(map.entries()).map(([date, answers]) => ({ date, answers }));

  // 連続日数（今日から遡って answers>0 が連続）
  let streak = 0;
  for (let i = perDay.length - 1; i >= 0; i--) {
    if (perDay[i].answers > 0) streak++;
    else break;
  }

  // 直近7日の合計
  const total7 = perDay.slice(-7).reduce((s, x) => s + x.answers, 0);

  return NextResponse.json({ days, perDay, streak, total7 });
}


