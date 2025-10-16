import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  // 1) ダミー模試
  const ms = await prisma.mockSession.create({
    data: {
      userId: u.id,
      qualificationCode: 'otsu4',
      startedAt: new Date(Date.now() - 3600_000),
      endedAt: new Date(),
      durationSec: 2700,
      scoreOverall: 58,
      perSubjectJson: JSON.stringify({ law: 42, physchem: 65, property_fire: 55 }),
      flaggedSubjects: JSON.stringify(['law', 'property_fire'])
    }
  });

  // 2) 直近回答を少し流し込む（law/property_fire に弱いタグを作る）
  const tags = [
    { subjectKey: 'law', tag: '指定数量', total: 8, correct: 3 },
    { subjectKey: 'law', tag: '貯蔵/取扱い', total: 6, correct: 2 },
    { subjectKey: 'property_fire', tag: '引火点', total: 7, correct: 3 },
    { subjectKey: 'property_fire', tag: '泡消火', total: 5, correct: 1 }
  ] as Array<{ subjectKey: string; tag: string; total: number; correct: number }>;

  // ダミードリルセッションを作る
  const dummySession = await prisma.drillSession.create({
    data: {
      userId: u.id,
      qualificationCode: 'otsu4',
      subject: 'law',
      startedAt: new Date(),
      totalQuestions: 0,
      correctCount: 0
    }
  });

  // 質問は既存DBのうち subject とタグが合うものを1件ずつ使い回す（無ければスキップ）
  for (const t of tags) {
    const q = await prisma.question.findFirst({
      where: { tags: { contains: t.tag } },
      include: { choices: { select: { id: true }, take: 1 } }
    });
    if (!q || !q.choices[0]) continue;

    for (let i = 0; i < t.total; i++) {
      await prisma.drillAnswer.create({
        data: {
          userId: u.id,
          sessionId: dummySession.id,
          questionId: q.id,
          choiceId: q.choices[0].id,
          isCorrect: i < t.correct,
          latencyMs: 500
        }
      });
    }
  }

  return NextResponse.json({ ok: true, mockSessionId: ms.id });
}
