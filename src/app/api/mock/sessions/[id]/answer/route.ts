import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { checkDailyCap } from '@/lib/usage';

const SUBJECT_KEYS = new Set(['law', 'physchem', 'property_fire']);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getAuthedUser(request).catch(() => null);
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const cap = await checkDailyCap(user.id);
  if (!cap.ok) {
    return NextResponse.json(
      {
        error: 'daily_cap_reached',
        message: `本日は上限に達しました（${cap.plan}：${cap.cap}件/日）`,
        plan: cap.plan,
        cap: cap.cap,
        count: cap.count,
      },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => ({}));
  const { questionId, choiceId, isCorrect, latencyMs, subjectKey } = body ?? {};

  if (typeof questionId !== 'string' || !questionId.trim()) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const subject = typeof subjectKey === 'string' ? subjectKey.trim() : '';
  if (!SUBJECT_KEYS.has(subject)) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const session = await prisma.mockSession.findUnique({ where: { id } });
  if (!session) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  if (session.userId && session.userId !== user.id) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  if (!session.userId) {
    await prisma.mockSession
      .update({
        where: { id },
        data: { userId: user.id },
      })
      .catch(() => {});
  }

  const latency =
    typeof latencyMs === 'number' && Number.isFinite(latencyMs) && latencyMs > 0
      ? Math.trunc(latencyMs)
      : null;

  const row = await prisma.mockAnswer.create({
    data: {
      sessionId: id,
      userId: user.id,
      questionId: questionId.trim(),
      choiceId: typeof choiceId === 'string' && choiceId.trim() ? choiceId.trim() : null,
      isCorrect: typeof isCorrect === 'boolean' ? isCorrect : null,
      latencyMs: latency,
      subjectKey: subject,
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, id: row.id });
}
