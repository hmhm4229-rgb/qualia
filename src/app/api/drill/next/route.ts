import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { getShortCacheHeaders } from '@/lib/cacheHeaders';
import { getQualificationCodeSync } from '@/lib/qualificationContext';

type Subject = 'law' | 'physchem' | 'property_fire';
const SUBJECTS: Subject[] = ['law', 'physchem', 'property_fire'];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function median(values: number[]) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function extractTags(source: unknown) {
  if (!source || typeof source !== 'object') return [] as string[];
  const record = source as Record<string, unknown>;
  const rawTags = record.tags;
  if (Array.isArray(rawTags)) {
    return rawTags.map((value) => String(value).trim()).filter(Boolean);
  }
  const explanation = record.explanation;
  if (typeof explanation === 'string') {
    const match = explanation.match(/\[tags:\s*([^\]]+)\]/i);
    if (match) {
      return match[1]
        .split(/\|/)
        .map((value) => value.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export async function GET(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) return NextResponse.json({ items: [] });

  const url = new URL(req.url);
  const qualificationCode = getQualificationCodeSync(req);
  const subjectParam = (url.searchParams.get('subject') || 'law').toLowerCase();
  if (!SUBJECTS.includes(subjectParam as Subject)) {
    return NextResponse.json({ items: [] });
  }
  const subject = subjectParam as Subject;
  const tag = url.searchParams.get('tag') || undefined;
  const rawLimit = Number(url.searchParams.get('limit') ?? '1');
  const limit = clamp(Number.isFinite(rawLimit) ? rawLimit : 1, 1, 5);

  const qualification = await prisma.qualification.findUnique({ where: { code: qualificationCode } });
  if (!qualification) return NextResponse.json({ items: [] });

  const answers = await prisma.drillAnswer.findMany({
    where: {
      userId: user.id,
      session: { subject },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      question: { select: { id: true, difficulty: true, explanation: true } },
    },
  });

  const answersFiltered = tag
    ? answers.filter((answer) => extractTags(answer.question).includes(tag))
    : answers;

  const recentForStats = answersFiltered.slice(0, 30);
  const accuracy = recentForStats.length
    ? recentForStats.filter((answer) => answer.isCorrect).length / recentForStats.length
    : 0.5;
  const avgLatencySec = recentForStats.length
    ? recentForStats.reduce((total, answer) => total + (answer.latencyMs ?? 0) / 1000, 0) /
      recentForStats.length
    : 12;

  const difficulties = recentForStats
    .map((answer) => answer.question?.difficulty ?? 0)
    .filter((value): value is number => typeof value === 'number' && value > 0);
  let target = difficulties.length ? Math.round(median(difficulties)) : 2;
  if (accuracy >= 0.75 && avgLatencySec <= 10) target += 1;
  else if (accuracy <= 0.45 || avgLatencySec >= 18) target -= 1;
  target = clamp(target, 1, 5);

  const avoidIds = answers
    .map((answer) => answer.question?.id)
    .filter((id): id is string => typeof id === 'string');

  const baseWhere = {
    examSlug: qualificationCode,
    subjectCode: subject,
    isActive: true,
    ...(avoidIds.length ? { id: { notIn: avoidIds } } : {}),
  };

  async function pickBy(whereDiff: Record<string, unknown>) {
    const rows = await prisma.question.findMany({
      where: { ...baseWhere, ...whereDiff },
      take: 20,
      select: {
        id: true,
        slug: true,
        stem: true,
        explanation: true,
        difficulty: true,
        choices: { select: { id: true, label: true, text: true, isCorrect: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    const filteredRows = tag ? rows.filter((row) => extractTags(row).includes(tag)) : rows;
    if (!filteredRows.length) return null;
    const shuffled = [...filteredRows];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, limit).map((row) => ({
      ...row,
      tags: extractTags(row),
    }));
  }

  const precise = await pickBy({ difficulty: target });
  const nearby =
    precise ||
    (await pickBy({ difficulty: { gte: clamp(target - 1, 1, 5), lte: clamp(target + 1, 1, 5) } }));
  const fallback = nearby || (await pickBy({}));

  return NextResponse.json(
    {
      items: fallback ?? [],
      meta: { target, acc: accuracy, avgLatencySec, subject, tag: tag ?? null },
    },
    { headers: getShortCacheHeaders() }
  );
}
