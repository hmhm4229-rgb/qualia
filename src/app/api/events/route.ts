import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  const b = await req.json().catch(()=> ({}));
  const name = String(b?.name || '');
  const props = b?.properties || {};
  if (!name) return NextResponse.json({ error:'bad_request' }, { status:400 });
  await prisma.eventLog.create({
    data: {
      userId: u?.id || 'anon',
      name,
      propertiesJson: JSON.stringify(props)
    }
  });
  return NextResponse.json({ ok:true });
}
