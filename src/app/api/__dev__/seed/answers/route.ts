import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { jstRangeToday } from '@/lib/plan';

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error:'forbidden' }, { status:403 });
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const b = await req.json().catch(()=>({}));
  const n = Math.max(1, Math.min(20, Number(b?.n ?? 10)));
  const { start, end } = jstRangeToday();
  const items = Array.from({ length: n }).map((_,i)=> ({
    userId: u.id,
    sessionId: 'dev',
    questionId: `q${i}`,
    choiceId: `c${i}`,
    isCorrect: i%2===0,
    latencyMs: 1000+i,
    createdAt: new Date(start.getTime()+ i*1000),
    updatedAt: new Date(start.getTime()+ i*1000)
  }));
  await prisma.drillAnswer.createMany({ data: items });
  return NextResponse.json({ ok:true, inserted: n });
}
