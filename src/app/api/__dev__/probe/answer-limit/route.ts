import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/authn';
import { enforceAnswerLimitOrThrow } from '@/lib/limits';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  try {
    const r = await enforceAnswerLimitOrThrow(u.id);
    return NextResponse.json({ ...r });
  } catch (e: unknown) {
    const err = e as { status?: number; payload?: Record<string, unknown> };
    if (err?.status === 402) return NextResponse.json({ error:'limit_reached', ...(err.payload||{}) }, { status:402 });
    throw e;
  }
}
