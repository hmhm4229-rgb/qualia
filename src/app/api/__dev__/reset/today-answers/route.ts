import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { jstRangeToday } from '@/lib/plan';

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error:'forbidden' }, { status:403 });
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const { start, end } = jstRangeToday();
  const del = await prisma.drillAnswer.deleteMany({ where: { userId: u.id, createdAt: { gte: start, lte: end } } });
  return NextResponse.json({ ok:true, deleted: del.count });
}
