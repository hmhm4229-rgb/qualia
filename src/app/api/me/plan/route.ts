import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/authn';
import { getUserPlan } from '@/lib/plan';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const plan = await getUserPlan(u.id);
  return NextResponse.json({ plan });
}
