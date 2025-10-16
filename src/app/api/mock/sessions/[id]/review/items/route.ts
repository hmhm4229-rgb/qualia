import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sess = await prisma.mockSession.findUnique({ where: { id } });
  if (!sess) return NextResponse.json({ items: [] }, { status: 404 });

  // セッション内の誤答を時系列で取得 → 問題IDを一意化（先に出た方を優先）
  const wrong = await prisma.mockAnswer.findMany({
    where: { sessionId: id, isCorrect: false },
    orderBy: { createdAt: 'asc' },
    select: { questionId: true },
  });
  const seen = new Set<string>();
  const ids = wrong
    .map((w: { questionId: string }) => w.questionId)
    .filter((qid: string): qid is string => !!qid && !seen.has(qid) && (seen.add(qid), true));

  if (!ids.length) return NextResponse.json({ items: [] });

  // まとめて取得（順序はあとで並べ直す）
  const qs = await prisma.question.findMany({
    where: { id: { in: ids } },
    select: {
      id: true,
      slug: true,
      stem: true,
      explanation: true,
      difficulty: true,
      tags: true,
      choices: { select: { id: true, label: true, text: true, isCorrect: true } },
    },
  });
  type QuestionData = (typeof qs)[0];
  const byId = new Map<string, QuestionData>(qs.map((q) => [q.id, q]));
  const ordered = ids
    .map((qid: string) => byId.get(qid))
    .filter((q): q is QuestionData => !!q);

  // tags を配列に変換（カンマ区切り文字列 → 配列）
  const items = ordered.map((q: QuestionData) => ({
    ...q,
    tags: q?.tags ? q.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
  }));

  return NextResponse.json({ items });
}
