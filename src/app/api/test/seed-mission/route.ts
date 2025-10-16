import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error:'forbidden' }, { status: 403 });
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const now = new Date();
  for (let d=0; d<7; d++){
    const day = new Date(now.getTime() - d*24*60*60*1000);

    // Create a session for this day
    const session = await prisma.drillSession.create({
      data: {
        userId: u.id,
        subject: 'law',
        qualificationCode: 'otsu4',
        startedAt: day,
        endedAt: new Date(day.getTime()+30*60*1000),
        totalQuestions: 15,
        correctCount: 10
      }
    });

    for (let i=0; i<15; i++){
      await prisma.drillAnswer.create({
        data: {
          userId: u.id,
          sessionId: session.id,
          questionId: 'seed-q-'+((i%5)+1),
          choiceId: 'seed-choice-a',
          isCorrect: i%3!==0,
          latencyMs: 35000 - d*1000,
          createdAt: new Date(day.getTime() - i*1000)
        }
      });
    }

    await prisma.attempt.create({
      data: {
        userId: u.id,
        kind: 'drill',
        qualificationCode: 'otsu4',
        startedAt: day,
        endedAt: new Date(day.getTime()+30*60*1000)
      }
    });
  }
  return NextResponse.json({ ok:true });
}
