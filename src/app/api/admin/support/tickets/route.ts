import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { ensureAdminByUserId } from '@/lib/rbac';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  await ensureAdminByUserId(u.id);

  const url = new URL(req.url);
  const status = (url.searchParams.get('status') || 'open') as 'open'|'pending'|'closed';
  const items = await prisma.supportTicket.findMany({
    where: { status }, orderBy: { createdAt: 'desc' }, take: 200
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  await ensureAdminByUserId(u.id);

  const b = await req.json().catch(()=> ({}));
  const id = String(b?.id || ''); const status = String(b?.status || '');
  if (!id || !['open','pending','closed'].includes(status)) return NextResponse.json({ error:'bad_request' }, { status:400 });

  await prisma.supportTicket.update({ where: { id }, data: { status: status as 'open'|'pending'|'closed' } });
  return NextResponse.json({ ok:true });
}
