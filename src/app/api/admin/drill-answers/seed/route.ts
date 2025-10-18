import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

type SeedBody = {
  subjectKey?: string;
  tag?: string;
  isCorrect?: boolean;
  daysAgo?: number;
  count?: number;
};

export async function POST(req: Request) {
  // Security: Prevent seed data manipulation in production
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Seed endpoints are disabled in production' },
      { status: 403 }
    );
  }

  const user = await getAuthedUser(req).catch(() => null);
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as SeedBody;
  const subjectKey = String(body.subjectKey || 'law');
  const tag = String(body.tag || 'seed');
  const isCorrect = Boolean(body.isCorrect);
  const daysAgo = Number.isFinite(body.daysAgo) ? Number(body.daysAgo) : 0;
  const count = Math.max(1, Number.isFinite(body.count) ? Number(body.count) : 1);

  const qualification = await prisma.qualification.findUnique({
    where: { code: 'otsu4' },
    select: { id: true },
  });
  if (!qualification) {
    return NextResponse.json({ error: 'qualification_not_found' }, { status: 400 });
  }

  const subject = await prisma.subject.findFirst({
    where: { qualificationId: qualification.id, key: subjectKey },
    select: { id: true },
  });
  if (!subject) {
    return NextResponse.json({ error: 'subject_not_found' }, { status: 400 });
  }

  const slug = `seed-${subjectKey}-${tag}-${Date.now()}`;
  const createdQuestion = await prisma.question.create({
    data: {
      qualificationId: qualification.id,
      subjectId: subject.id,
      slug,
      stem: `Seed ${tag}`,
      explanation: 'seed',
      difficulty: 1,
      tags: tag,
      choices: {
        create: [
          { label: 'A', text: 'A', isCorrect: false },
          { label: 'B', text: 'B', isCorrect: true },
          { label: 'C', text: 'C', isCorrect: false },
          { label: 'D', text: 'D', isCorrect: false },
        ],
      },
    },
    include: { choices: true },
  });

  const createdAt = new Date(Date.now() - daysAgo * 86_400_000);
  const session = await prisma.drillSession.create({
    data: {
      userId: user.id,
      qualificationCode: 'otsu4',
      subject: subjectKey,
      startedAt: createdAt,
      endedAt: createdAt,
      totalQuestions: count,
      correctCount: isCorrect ? count : 0,
    },
  });

  const correctChoice = createdQuestion.choices.find((choice) => choice.isCorrect) ?? createdQuestion.choices[0];
  const wrongChoice = createdQuestion.choices.find((choice) => !choice.isCorrect) ?? createdQuestion.choices[0];

  for (let i = 0; i < count; i += 1) {
    await prisma.drillAnswer.create({
      data: {
        sessionId: session.id,
        userId: user.id,
        questionId: createdQuestion.id,
        choiceId: isCorrect ? correctChoice.id : wrongChoice.id,
        isCorrect,
        latencyMs: 8000,
        createdAt,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    questionId: createdQuestion.id,
    sessionId: session.id,
    createdAt,
  });
}
