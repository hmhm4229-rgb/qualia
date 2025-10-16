import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error:'forbidden' }, { status: 403 });
  }
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  await prisma.user.update({ where:{ id: u.id }, data:{ role: 'admin' } });
  return NextResponse.json({ ok:true });
}
