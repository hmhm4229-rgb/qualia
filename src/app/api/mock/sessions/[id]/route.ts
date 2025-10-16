import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const s = await prisma.mockSession.findUnique({ where: { id } });
  if (!s || s.userId !== u.id) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const questionIds = JSON.parse(s.questionIds || '[]') as string[];

  const qs = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    include: { choices: true, subject: { select: { key: true, name: true } } }
  });

  // &s� questionIds k
  const order = new Map(questionIds.map((id, i) => [id, i]));
  qs.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

  // c���o�Y
  const items = qs.map(q => ({
    id: q.id,
    subjectKey: q.subject?.key,
    stem: q.stem,
    explanation: q.explanation,
    choices: q.choices.sort((a, b) => a.label.localeCompare(b.label)).map(c => ({ label: c.label, text: c.text }))
  }));

  return NextResponse.json({ sessionId: s.id, durationSec: s.durationSec, items });
}
