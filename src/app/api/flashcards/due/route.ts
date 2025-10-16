import type { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { nowJST } from '@/lib/jst';
import { getUserPlan, canUseSrs } from '@/lib/plan';

async function seedFromWrongs(userId: string, max = 20) {
  const wrongs = await prisma.drillAnswer.findMany({
    where: { userId, isCorrect: false },
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: { questionId: true },
  });
  const uniqueIds = Array.from(new Set(wrongs.map((row) => row.questionId))).slice(0, max);
  if (!uniqueIds.length) return 0;

  const existing = await prisma.srsState.findMany({
    where: { userId, questionId: { in: uniqueIds } },
    select: { questionId: true },
  });
  const existingIds = new Set(existing.map((row) => row.questionId));
  const toCreate = uniqueIds
    .filter((questionId) => !existingIds.has(questionId))
    .map((questionId) => ({
      userId,
      questionId,
      ease: 2.3,
      intervalDays: 0,
      repetitions: 0,
      dueAt: nowJST(),
      lastResult: null,
    }));

  if (toCreate.length) {
    await prisma.srsState.createMany({ data: toCreate });
  }
  return toCreate.length;
}

export async function GET(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) {
    return NextResponse.json({ items: [], dueCount: 0 });
  }

  const plan = await getUserPlan(user.id);
  if (!canUseSrs(plan)) {
    return NextResponse.json({ error: 'forbidden', message: 'この機能は有料プランで利用できます' }, { status: 403 });
  }

  const url = new URL(req.url);
  const subject = url.searchParams.get('subject') || undefined;
  const limitParam = Number(url.searchParams.get('limit') ?? '10');
  const limit = Number.isFinite(limitParam) ? Math.max(1, Math.min(50, Math.trunc(limitParam))) : 10;
  const now = nowJST();

  const where: Prisma.SrsStateWhereInput = {
    userId: user.id,
    dueAt: { lte: now },
    ...(subject ? { question: { subject: { key: subject } } } : {}),
  };

  const fetchDue = async () =>
    prisma.srsState.findMany({
      where,
      orderBy: { dueAt: 'asc' },
      take: limit,
      include: {
        question: {
          include: {
            choices: true,
            subject: { select: { key: true } },
          },
        },
      },
    });

  let items = await fetchDue();
  if (!items.length) {
    await seedFromWrongs(user.id, 20).catch(() => undefined);
    items = await fetchDue();
  }

  const dueCount = await prisma.srsState.count({
    where: {
      userId: user.id,
      dueAt: { lte: now },
    },
  });

  const payload = items.map((state) => ({
    srsId: state.id,
    questionId: state.questionId,
    subjectKey: state.question?.subject?.key,
    slug: state.question?.slug,
    stem: state.question?.stem,
    explanation: state.question?.explanation,
    choices: (state.question?.choices ?? [])
      .slice()
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((choice) => ({
        label: choice.label,
        text: choice.text,
        isCorrect: choice.isCorrect,
      })),
  }));

  return NextResponse.json({ items: payload, dueCount });
}
