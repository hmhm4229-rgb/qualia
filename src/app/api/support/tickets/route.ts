import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const items = await prisma.supportTicket.findMany({
    where: { userId: u.id }, orderBy: { createdAt: 'desc' }, take: 20
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const body = await req.json().catch(()=> ({}));
  const email = String(body?.email || '').trim();
  const subject = String(body?.subject || '').trim().slice(0, 120);
  const text = String(body?.body || '').trim().slice(0, 4000);
  if (!email || !subject || !text) return NextResponse.json({ error:'bad_request' }, { status:400 });

  // 2分レート制限
  const last = await prisma.supportTicket.findFirst({
    where: { userId: u.id }, orderBy: { createdAt: 'desc' }
  });
  if (last && (Date.now() - +last.createdAt) < 2*60*1000) {
    return NextResponse.json({ error:'rate_limited' }, { status:429 });
  }

  const t = await prisma.supportTicket.create({
    data: { userId: u.id, email, subject, body: text }
  });
  return NextResponse.json({ ok:true, id: t.id });
}
