// app/api/admin/answers/seed/route.ts
import { requireAdmin } from '@/lib/admin';
import { getAuthedUser } from '@/lib/authn';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

function atJSTDate(daysAgo: number){
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(12,0,0,0); // JST正午
  return d;
}

export async function POST(req: Request) {
  // Security: Prevent seed data manipulation in production
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Seed endpoints are disabled in production' },
      { status: 403 }
    );
  }

  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.res;

  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));

  // New format: array of {questionId, choiceId, isCorrect, latencyMs?}
  const answers: Array<{ questionId: string; choiceId: string; isCorrect: boolean; latencyMs?: number }> = body?.answers ?? [];

  if (answers.length > 0) {
    // Bulk insert mode
    const session = await prisma.drillSession.create({
      data: {
        userId: u.id,
        qualificationCode: 'otsu4',
        subject: 'law',
        startedAt: new Date(),
        totalQuestions: 0,
        correctCount: 0
      }
    });

    for (const a of answers) {
      await prisma.drillAnswer.create({
        data: {
          userId: u.id,
          sessionId: session.id,
          questionId: a.questionId,
          choiceId: a.choiceId,
          isCorrect: a.isCorrect,
          latencyMs: a.latencyMs ?? 1000,
          createdAt: new Date()
        }
      });
    }

    return NextResponse.json({ ok: true, count: answers.length });
  }

  // Legacy format: days-based seeding
  const days: Array<{ daysAgo: number; count: number }> = body?.days ?? [];
  const subjectKey = body?.subjectKey || 'law';

  // 既存の簡単な問題を1件拾う or なければ作る
  let q = await prisma.question.findFirst({ where: { subject: { key: subjectKey } }, select: { id: true } });
  if (!q) {
    // 資格と科目のIDを取得
    const qualification = await prisma.qualification.findUnique({ where: { code: 'otsu4' } });
    const subject = await prisma.subject.findFirst({ where: { key: subjectKey } });

    if (!qualification || !subject) {
      return NextResponse.json({ error: 'qualification or subject not found' }, { status: 400 });
    }

    q = await prisma.question.create({
      data: {
        slug: `seed-${Date.now()}`,
        qualificationId: qualification.id,
        subjectId: subject.id,
        stem: 'シード用ダミー',
        explanation: '',
        difficulty: 1,
        tags: 'seed',
        choices: {
          create: [
            { label: 'A', text: 'A', isCorrect: true },
            { label: 'B', text: 'B', isCorrect: false },
            { label: 'C', text: 'C', isCorrect: false },
            { label: 'D', text: 'D', isCorrect: false },
          ]
        }
      },
      select: { id: true }
    });
  }

  // セッションを1つ作成
  const session = await prisma.drillSession.create({
    data: {
      userId: u.id,
      qualificationCode: 'otsu4',
      subject: subjectKey,
      startedAt: new Date(),
      totalQuestions: 0,
      correctCount: 0
    }
  });

  for (const d of days) {
    for (let i = 0; i < d.count; i++) {
      await prisma.drillAnswer.create({
        data: {
          userId: u.id,
          sessionId: session.id,
          questionId: q.id,
          choiceId: 'seed',
          isCorrect: true,
          latencyMs: 1000,
          createdAt: atJSTDate(d.daysAgo)
        }
      });
    }
  }

  return NextResponse.json({ ok: true });
}







