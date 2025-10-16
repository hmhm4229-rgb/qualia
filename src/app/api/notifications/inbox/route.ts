import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const rows = await prisma.notification.findMany({
    where: { userId: u.id },
    orderBy: { scheduledAt: 'desc' },
    take: 20
  });
  const unread = rows.filter(r => !r.readAt).length;
  return NextResponse.json({ items: rows, unread });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const body = await req.json().catch(()=> ({}));
  const id = String(body?.id || '');
  if (!id) return NextResponse.json({ error:'bad_request' }, { status:400 });
  await prisma.notification.updateMany({ where: { id, userId: u.id }, data: { readAt: new Date() } });
  return NextResponse.json({ ok:true });
}
