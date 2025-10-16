import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const body = await req.json().catch(()=> ({}));
  const examDateStr = String(body?.examDate || ''); // 'YYYY-MM-DD'
  const dailyTargetMinutes = Math.max(5, Math.min(180, Number(body?.dailyTargetMinutes || 30)));

  if (!/^\d{4}-\d{2}-\d{2}$/.test(examDateStr)) {
    return NextResponse.json({ error:'invalid_exam_date' }, { status:400 });
  }
  const examDate = new Date(examDateStr + 'T00:00:00+09:00');

  await prisma.userPref.upsert({
    where: { userId: u.id },
    update: { examDate, targetMinutesPerDay: dailyTargetMinutes },
    create: { userId: u.id, examDate, targetMinutesPerDay: dailyTargetMinutes }
  });

  return NextResponse.json({ ok:true });
}
