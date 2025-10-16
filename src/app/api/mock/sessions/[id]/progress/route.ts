import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const SUBJECTS = [
  { key: 'law', name: '\u6cd5\u4ee4', total: 15 },
  { key: 'physchem', name: '\u7269\u7406\u5316\u5b66', total: 10 },
  { key: 'property_fire', name: '\u6027\u8cea\u30fb\u6d88\u706b', total: 10 },
] as const;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const session = await prisma.mockSession.findUnique({ where: { id } });
  if (!session) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const durationSec = Number.isFinite(session.durationSec)
    ? Math.max(0, Number(session.durationSec))
    : 2700;

  const startedAt = session.startedAt ?? new Date();
  const endedAt = session.endedAt ?? null;

  const answers = await prisma.mockAnswer.findMany({
    where: { sessionId: id },
    select: { subjectKey: true, latencyMs: true },
  });

  const subjectMap = new Map<string, { answered: number; spentSec: number }>();
  for (const subject of SUBJECTS) {
    subjectMap.set(subject.key, { answered: 0, spentSec: 0 });
  }

  for (const answer of answers) {
    const bucket = subjectMap.get(answer.subjectKey);
    if (!bucket) continue;
    bucket.answered += 1;
    const spent =
      typeof answer.latencyMs === 'number'
        ? Math.max(0, Math.round(answer.latencyMs / 1000))
        : 0;
    bucket.spentSec += spent;
  }

  const totalQuestions = SUBJECTS.reduce((sum, subject) => sum + subject.total, 0);
  const now = new Date();
  const elapsedMs = (endedAt ?? now).getTime() - startedAt.getTime();
  const elapsedSec = Math.max(0, Math.round(elapsedMs / 1000));
  const remainingSec = Math.max(0, durationSec - elapsedSec);

  const subjects = SUBJECTS.map((subject) => {
    const bucket = subjectMap.get(subject.key)!;
    const recommendedSec = Math.round(durationSec * (subject.total / totalQuestions));
    const remainingSubjectSec = Math.max(0, recommendedSec - bucket.spentSec);
    return {
      key: subject.key,
      name: subject.name,
      totalQuestions: subject.total,
      answered: bucket.answered,
      recommendedSec,
      spentSec: bucket.spentSec,
      remainingSec: remainingSubjectSec,
    };
  });

  return NextResponse.json({
    sessionId: id,
    overall: { durationSec, elapsedSec, remainingSec },
    subjects,
  });
}
