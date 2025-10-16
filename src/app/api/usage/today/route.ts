import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/authn';
import { getUserPlanAndCap, countTodayAnswers } from '@/lib/usage';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ plan: 'free', cap: 10, count: 0, remaining: 10 });
  const { plan, cap } = await getUserPlanAndCap(u.id);
  const count = await countTodayAnswers(u.id);
  const remaining = cap == null ? null : Math.max(0, cap - count);
  return NextResponse.json({ plan, cap, count, remaining });
}
