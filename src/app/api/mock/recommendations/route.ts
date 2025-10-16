import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const b = await req.json().catch(() => ({}));
  const filters = b?.filters;
  if (!filters || !filters.subject) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  // 既存のドリル作成APIと整合（必要に応じてプロパティ名を調整）
  const sess = await prisma.drillSession.create({
    data: {
      userId: u.id,
      qualificationCode: b?.qualificationCode || 'otsu4',
      subject: filters.subject,
      startedAt: new Date(),
      totalQuestions: 0,
      correctCount: 0
    },
    select: { id: true }
  });

  return NextResponse.json({ ok: true, sessionId: sess.id });
}
