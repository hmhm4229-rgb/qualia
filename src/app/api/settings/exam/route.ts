import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const s = await prisma.userPref.findUnique({ where: { userId: u.id } });
  return NextResponse.json({
    examDate: s?.examDate ?? null,
    targetQuestionsPerDay: s?.targetQuestionsPerDay ?? null,
    targetMinutesPerDay: s?.targetMinutesPerDay ?? null
  });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const b = await req.json().catch(()=> ({}));
  const examDate = b?.examDate ? new Date(String(b.examDate)) : null;
  const tq = b?.targetQuestionsPerDay != null ? Math.max(5, Math.min(500, Number(b.targetQuestionsPerDay))) : null;
  const tm = b?.targetMinutesPerDay  != null ? Math.max(5, Math.min(600, Number(b.targetMinutesPerDay)))  : null;

  const s = await prisma.userPref.upsert({
    where: { userId: u.id },
    update: {
      ...(examDate !== null && { examDate }),
      ...(tq !== null && { targetQuestionsPerDay: tq }),
      ...(tm !== null && { targetMinutesPerDay: tm })
    },
    create: {
      userId: u.id,
      examDate,
      targetQuestionsPerDay: tq ?? 20,
      targetMinutesPerDay: tm ?? 30
    }
  });
  return NextResponse.json({
    ok:true,
    examDate: s.examDate,
    targetQuestionsPerDay: s.targetQuestionsPerDay,
    targetMinutesPerDay: s.targetMinutesPerDay
  });
}
