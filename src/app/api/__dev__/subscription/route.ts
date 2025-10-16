import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error:'forbidden' }, { status:403 });
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const b = await req.json().catch(()=> ({}));
  const planCode = String(b?.planCode || 'free'); // 'free'|'light'|'pro'
  const status = String(b?.status || 'active');

  // 単純に「最新を1件」持つ想定。schema差異があればフィールド名を合わせてください。
  const sub = await prisma.subscription.upsert({
    where: { userId: u.id },
    update: { planCode, status },
    create: { userId: u.id, planCode, status }
  });
  return NextResponse.json({ ok:true, planCode: sub.planCode, status: sub.status });
}
