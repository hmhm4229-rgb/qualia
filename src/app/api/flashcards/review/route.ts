import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { nextSrs } from '@/lib/srs';
import { getUserPlan, canUseSrs } from '@/lib/plan';

export async function POST(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const plan = await getUserPlan(user.id);
  if (!canUseSrs(plan)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const questionId = typeof body?.questionId === 'string' ? body.questionId.trim() : '';
  const rawResult = typeof body?.result === 'string' ? body.result : '';
  const result = rawResult === 'correct' || rawResult === 'wrong' ? rawResult : null;

  if (!questionId || !result) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const prev = await prisma.srsState.findUnique({
    where: { userId_questionId: { userId: user.id, questionId } },
  });

  const base = prev
    ? {
        ease: prev.ease,
        intervalDays: prev.intervalDays,
        repetitions: prev.repetitions,
      }
    : { ease: 2.3, intervalDays: 0, repetitions: 0 };

  const next = nextSrs(base, result);

  const updated = await prisma.srsState.upsert({
    where: { userId_questionId: { userId: user.id, questionId } },
    update: {
      ease: next.ease,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      dueAt: next.dueAt,
      lastResult: result,
    },
    create: {
      userId: user.id,
      questionId,
      ease: next.ease,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      dueAt: next.dueAt,
      lastResult: result,
    },
  });

  return NextResponse.json({
    ok: true,
    nextDueAt: updated.dueAt,
    ease: updated.ease,
    intervalDays: updated.intervalDays,
    repetitions: updated.repetitions,
  });
}
