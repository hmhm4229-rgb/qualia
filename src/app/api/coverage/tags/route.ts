import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

function pct(n: number, d: number) {
  if (!d) return 0;
  return Math.round((n / d) * 100);
}

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const qualification = url.searchParams.get('qualification') || 'otsu4';
  const subject = url.searchParams.get('subject') || ''; // law | physchem | property_fire
  const days = Number(url.searchParams.get('days') || 0); // 0=制限なし
  const minTotal = Math.max(1, Number(url.searchParams.get('min') || 3)); // 少なすぎるタグを除外

  // 問題母集団（対象資格＋科目絞り）
  const whereQ: Record<string, unknown> = {
    qualification: { code: qualification },
    ...(subject ? { subject: { key: subject } } : {}),
  };

  const questions = await prisma.question.findMany({
    where: whereQ,
    select: { id: true, tags: true },
  });

  // タグ→総数
  const totalByTag = new Map<string, number>();
  for (const q of questions) {
    let tagArray: string[] = [];
    try {
      tagArray = JSON.parse(q.tags || '[]');
    } catch {
      // フォールバック: カンマ区切りまたは空
      tagArray = q.tags ? q.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    }
    for (const t of tagArray) {
      const tag = t.trim();
      if (!tag) continue;
      totalByTag.set(tag, (totalByTag.get(tag) || 0) + 1);
    }
  }

  // ユーザ回答（期間＆科目＆資格で絞り、distinct questionId 単位で Coverage 算出）
  const whereA: Record<string, unknown> = {
    userId: u.id,
    ...(days > 0 ? { createdAt: { gte: new Date(Date.now() - days * 86400_000) } } : {}),
    ...(subject ? { question: { subject: { key: subject } } } : {}),
    ...(qualification ? { question: { qualification: { code: qualification } } } : {}),
  };

  const answers = await prisma.drillAnswer.findMany({
    where: whereA,
    select: {
      questionId: true,
      isCorrect: true,
      question: { select: { tags: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 10000,
  });

  // Coverage は「一度でも解いた問題のユニーク数」で計算
  const seenByTag = new Map<string, Set<string>>();
  const correctByTag = new Map<string, number>();
  const answerCountByTag = new Map<string, number>();

  for (const a of answers) {
    let tagArray: string[] = [];
    try {
      tagArray = JSON.parse(a.question?.tags || '[]');
    } catch {
      tagArray = a.question?.tags ? a.question.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    }
    if (!tagArray.length) continue;
    for (const t of tagArray) {
      const tag = t.trim(); if (!tag) continue;
      if (!seenByTag.has(tag)) seenByTag.set(tag, new Set());
      seenByTag.get(tag)!.add(a.questionId);
      answerCountByTag.set(tag, (answerCountByTag.get(tag) || 0) + 1);
      if (a.isCorrect) correctByTag.set(tag, (correctByTag.get(tag) || 0) + 1);
    }
  }

  // 行生成
  const rows = Array.from(totalByTag.entries())
    .map(([tag, totalQuestions]) => {
      const seen = seenByTag.get(tag)?.size || 0;
      const coveragePct = pct(seen, totalQuestions);
      const correct = correctByTag.get(tag) || 0;
      const answered = answerCountByTag.get(tag) || 0;
      const accuracyPct = pct(correct, answered);
      return {
        tag,
        totalQuestions,
        answeredUnique: seen,
        coveragePct,
        answeredCount: answered,
        correctCount: correct,
        accuracyPct,
      };
    })
    .filter((r) => r.totalQuestions >= minTotal)
    .sort((a, b) => a.coveragePct - b.coveragePct || b.totalQuestions - a.totalQuestions)
    .slice(0, 200);

  return NextResponse.json({
    qualification,
    subject: subject || null,
    days: days || null,
    items: rows,
  });
}
