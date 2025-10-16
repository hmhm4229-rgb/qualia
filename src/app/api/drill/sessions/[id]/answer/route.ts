import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { checkDailyCap } from '@/lib/usage';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: sessionId } = await params;
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const cap = await checkDailyCap(u.id);
  console.log('cap state', cap);
  if (!cap.ok) {
    return NextResponse.json(
      {
        error: 'quota_exceeded',
        message: '無料プランは1日10問までです。プランをアップグレードすると上限なく学習できます。',
        plan: cap.plan,
        limit: cap.cap,
      },
      { status: 402 },
    );
  }
  const body = await req.json().catch(() => ({}));
  const questionId = String(body?.questionId || '');
  const choiceId = String(body?.choiceId || '');
  const latencyMs = Number(body?.latencyMs ?? 0) || 0;
  if (!questionId || !choiceId) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const c = await prisma.choice.findUnique({ where: { id: choiceId }, select: { isCorrect: true } });
  if (!c) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  await prisma.$transaction([
    prisma.drillAnswer.create({
      data: { sessionId, questionId, choiceId, isCorrect: !!c.isCorrect, latencyMs, userId: u?.id ?? null },
    }),
    prisma.drillSession.update({
      where: { id: sessionId },
      data: { totalQuestions: { increment: 1 }, correctCount: c.isCorrect ? { increment: 1 } : undefined },
    }),
  ]);

  return NextResponse.json({ ok: true, correct: !!c.isCorrect });
}
