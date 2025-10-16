import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { nowJST } from '@/lib/jst';

const DAY_MS = 24 * 60 * 60 * 1000;

type SrsStateRecord = {
  id: string;
  userId: string;
  questionId: string;
  ease: number;
  intervalDays: number;
  repetitions: number;
  dueAt: Date | null;
  lastResult?: string | null;
};

type SrsStateEnsureDelegate = {
  upsert(args: unknown): Promise<SrsStateRecord>;
};

export async function POST(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const db = prisma as unknown as { srsState: SrsStateEnsureDelegate };
  const body = await req.json().catch(() => ({}));
  const questionId = typeof body?.questionId === 'string' ? body.questionId.trim() : '';
  const dueInDays = Number(body?.dueInDays ?? 0);

  if (!questionId) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const offsetDays = Number.isFinite(dueInDays) ? dueInDays : 0;
  const dueAt = new Date(nowJST().getTime() + offsetDays * DAY_MS);

  const state = await db.srsState.upsert({
    where: { userId_questionId: { userId: user.id, questionId } },
    update: {
      dueAt,
    },
    create: {
      userId: user.id,
      questionId,
      ease: 2.3,
      intervalDays: 0,
      repetitions: 0,
      dueAt,
    },
  });

  return NextResponse.json({ ok: true, state });
}
