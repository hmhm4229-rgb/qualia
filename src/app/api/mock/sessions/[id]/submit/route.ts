import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

type Ans = { questionId: string; choiceLabel: 'A' | 'B' | 'C' | 'D' };

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const answers = (body?.answers || []) as Ans[];

  const s = await prisma.mockSession.findUnique({ where: { id } });
  if (!s || s.userId !== u.id) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const questionIds = JSON.parse(s.questionIds || '[]') as string[];

  // 参照データ
  const qs = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    include: { choices: true, subject: { select: { key: true } } }
  });

  const correctMap = new Map(qs.map(q => [q.id, q.choices.find(c => c.isCorrect)?.label || '']));
  const subMap = new Map(qs.map(q => [q.id, q.subject?.key as 'law' | 'physchem' | 'property_fire']));

  // 採点
  let correct = 0;
  const per: Record<'law' | 'physchem' | 'property_fire', { correct: number; total: number }> = {
    law: { correct: 0, total: 0 },
    physchem: { correct: 0, total: 0 },
    property_fire: { correct: 0, total: 0 }
  };

  for (const qid of questionIds) {
    const sub = subMap.get(qid) || 'law';
    per[sub].total += 1;
    const a = answers.find(x => x.questionId === qid);
    if (a && a.choiceLabel === correctMap.get(qid)) {
      correct += 1;
      per[sub].correct += 1;
    }
  }

  const pct = Math.round((correct / questionIds.length) * 100);
  const perSubject = Object.fromEntries(
    Object.entries(per).map(([k, v]) => [k, v.total ? Math.round((v.correct / v.total) * 100) : 0])
  ) as Record<string, number>;
  const flagged = Object.entries(perSubject).filter(([_, p]) => p < 40).map(([k]) => k);

  const endedAt = new Date();
  const durationSec = s.durationSec;

  await prisma.mockSession.update({
    where: { id: s.id },
    data: {
      endedAt,
      durationSec,
      scoreOverall: pct,
      perSubjectJson: JSON.stringify(perSubject),
      flaggedSubjects: JSON.stringify(flagged)
    }
  });

  return NextResponse.json({ sessionId: s.id, scoreOverall: pct, perSubject, flaggedSubjects: flagged });
}
