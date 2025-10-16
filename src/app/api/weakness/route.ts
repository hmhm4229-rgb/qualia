import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

const SUBJECT_LABEL: Record<string, string> = {
  law: 'Law',
  physchem: 'Physical Chemistry',
  property_fire: 'Properties & Fire'
};

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const lastN = Math.max(50, Math.min(1000, Number(url.searchParams.get('n') || 200)));

  // Get last N answers with question details
  const rows = await prisma.drillAnswer.findMany({
    where: { userId: u.id },
    orderBy: { createdAt: 'desc' },
    take: lastN,
    select: {
      isCorrect: true,
      question: { select: { subject: { select: { key: true } }, tags: true } }
    }
  });

  if (!rows.length) {
    return NextResponse.json({
      subjects: [],
      topSubjects: [],
      topTags: [],
      totalAnswers: 0
    });
  }

  // Aggregate by subject and tag
  const perSub = new Map<string, { correct: number; total: number }>();
  const perTag = new Map<string, { correct: number; total: number }>();

  for (const r of rows) {
    const sk = r.question?.subject?.key || 'law';
    const sub = perSub.get(sk) || { correct: 0, total: 0 };
    sub.total += 1;
    if (r.isCorrect) sub.correct += 1;
    perSub.set(sk, sub);

    const tags = typeof r.question?.tags === 'string'
      ? r.question.tags.split(',').map(t => t.trim()).filter(Boolean)
      : [];
    for (const t of tags) {
      const k = t.trim();
      if (!k) continue;
      const tg = perTag.get(k) || { correct: 0, total: 0 };
      tg.total += 1;
      if (r.isCorrect) tg.correct += 1;
      perTag.set(k, tg);
    }
  }

  const subjects = Array.from(perSub.entries()).map(([key, v]) => {
    const pct = v.total ? Math.round((v.correct / v.total) * 100) : 0;
    return { key, name: SUBJECT_LABEL[key] || key, correct: v.correct, total: v.total, pct };
  }).sort((a, b) => a.pct - b.pct || b.total - a.total);

  // Top 3 subjects (filter out those with too few answers: total >= 5)
  const topSubjects = subjects.filter(s => s.total >= 5).slice(0, 3);

  const tags = Array.from(perTag.entries()).map(([tag, v]) => {
    const wrong = v.total - v.correct;
    const wr = v.total ? wrong / v.total : 0;
    return { tag, correct: v.correct, total: v.total, wrong, wrongRate: Math.round(wr * 100) };
  })
    .filter(t => t.total >= 5)
    .sort((a, b) => b.wrong - a.wrong || b.wrongRate - a.wrongRate)
    .slice(0, 3);

  return NextResponse.json({
    subjects,
    topSubjects,
    topTags: tags,
    totalAnswers: rows.length
  });
}
