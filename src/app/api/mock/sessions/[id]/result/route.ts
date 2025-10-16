import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const s = await prisma.mockSession.findUnique({ where: { id } });
  if (!s || s.userId !== u.id) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const perSubject = s.perSubjectJson ? JSON.parse(s.perSubjectJson) : { law: 0, physchem: 0, property_fire: 0 };
  const flaggedSubjects = s.flaggedSubjects ? JSON.parse(s.flaggedSubjects) : [];

  return NextResponse.json({
    sessionId: s.id,
    scoreOverall: s.scoreOverall ?? 0,
    perSubject,
    flaggedSubjects
  });
}
