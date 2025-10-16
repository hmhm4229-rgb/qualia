import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const choiceId = String(body?.choiceId || '');
  if (!choiceId) return NextResponse.json({ error: 'choiceId_required' }, { status: 400 });

  const choice = await prisma.choice.findUnique({ where: { id: choiceId }, select: { isCorrect: true, questionId: true } });
  if (!choice) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  return NextResponse.json({ ok: true, correct: choice.isCorrect, questionId: choice.questionId });
}
