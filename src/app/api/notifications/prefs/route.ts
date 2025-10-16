import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const p = await prisma.notificationPreference.findUnique({ where: { userId: u.id } });
  return NextResponse.json(p ?? { enabled:false, remindAt:'20:00', timezone:'Asia/Tokyo' });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const body = await req.json().catch(()=> ({}));
  const enabled = !!body?.enabled;
  const remindAt = String(body?.remindAt || '20:00').slice(0,5);
  const timezone = (body?.timezone || 'Asia/Tokyo').toString();

  const p = await prisma.notificationPreference.upsert({
    where: { userId: u.id },
    create: { userId: u.id, enabled, remindAt, timezone },
    update: { enabled, remindAt, timezone }
  });
  return NextResponse.json({ ok:true, pref: p });
}
