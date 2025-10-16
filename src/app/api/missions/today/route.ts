import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { recommendMission } from '@/lib/mission';
import { rangeOfTodayJST } from '@/lib/jst';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  // 既に保存済みならそれを返す
  const { from, to } = rangeOfTodayJST();
  const saved = await prisma.missionProgress.findFirst({
    where: { userId: u.id, date: { gte: from, lte: to } },
    select: { targetQuestionsPerDay: true, minutes: true, completedQuestions: true, streak: true }
  });

  const reco = await recommendMission(u.id);
  return NextResponse.json({
    recommended: reco,
    saved: saved ? {
      targetQuestions: saved.targetQuestionsPerDay ?? null,
      targetMinutes: saved.minutes ?? null,
      completedQuestions: saved.completedQuestions ?? 0,
      streak: saved.streak ?? 0
    } : null
  });
}
