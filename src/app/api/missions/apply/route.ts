import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { rangeOfTodayJST } from '@/lib/jst';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const b = await req.json().catch(()=> ({}));
  const q = Math.max(5, Math.min(100, Number(b?.targetQuestions || 0)));
  const m = Math.max(5, Math.min(120, Number(b?.targetMinutes || 0)));

  const { from, to } = rangeOfTodayJST();
  const today = await prisma.missionProgress.findFirst({ where: { userId: u.id, date: { gte: from, lte: to } } });
  if (today) {
    await prisma.missionProgress.update({ where: { id: today.id }, data: { targetQuestionsPerDay: q, minutes: m } });
  } else {
    await prisma.missionProgress.create({
      data: { userId: u.id, date: from, completedQuestions: 0, minutes: m, targetQuestionsPerDay: q, streak: 0 }
    });
  }
  return NextResponse.json({ ok:true, targetQuestions: q, targetMinutes: m });
}
