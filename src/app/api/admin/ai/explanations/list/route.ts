import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const items = await prisma.explanationDraft.findMany({
    orderBy: { createdAt:'desc' },
    take: 50
  });
  return NextResponse.json({ items });
}
