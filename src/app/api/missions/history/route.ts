import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { nowJST, startOfDayJST, endOfDayJST, addDaysJST } from '@/lib/jst';

type UserPrefDelegate = {
  findUnique(args: { where: { userId: string } }): Promise<{
    targetQuestionsPerDay?: number | null;
    targetMinutesPerDay?: number | null;
  } | null>;
};

type DrillAnswerDelegate = {
  findMany(args: unknown): Promise<Array<{ createdAt: Date; latencyMs: number | null }>>;
};

type PrismaClientLite = {
  userPref: UserPrefDelegate;
  drillAnswer: DrillAnswerDelegate;
};

export async function GET(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) {
    return NextResponse.json({ days: [] });
  }

  const db = prisma as unknown as PrismaClientLite;
  const pref = await db.userPref.findUnique({ where: { userId: user.id } }).catch(() => null);
  const targetQuestions = pref?.targetQuestionsPerDay ?? 20;
  const targetMinutes = pref?.targetMinutesPerDay ?? 30;

  const today = nowJST();
  const from = startOfDayJST(addDaysJST(today, -6));
  const to = endOfDayJST(today);

  const rows = await db.drillAnswer.findMany({
    where: { userId: user.id, createdAt: { gte: from, lte: to } },
    select: { createdAt: true, latencyMs: true },
  });

  const toKey = (date: Date) => {
    const local = new Date(date.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }));
    const y = local.getFullYear();
    const m = String(local.getMonth() + 1).padStart(2, '0');
    const d = String(local.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const perDay = new Map<
    string,
    {
      questions: number;
      minutes: number;
    }
  >();

  for (const row of rows) {
    const key = toKey(row.createdAt);
    const entry = perDay.get(key) ?? { questions: 0, minutes: 0 };
    entry.questions += 1;
    entry.minutes += Math.round((row.latencyMs ?? 0) / 1000 / 60);
    perDay.set(key, entry);
  }

  const days: Array<{ date: string; q: number; m: number; ok: boolean }> = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = addDaysJST(today, -i);
    const key = toKey(day);
    const entry = perDay.get(key) ?? { questions: 0, minutes: 0 };
    const ok = entry.questions >= targetQuestions && entry.minutes >= targetMinutes;
    days.push({ date: key, q: entry.questions, m: entry.minutes, ok });
  }

  return NextResponse.json({
    days,
    target: { q: targetQuestions, m: targetMinutes },
  });
}
