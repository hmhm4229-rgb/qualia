import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await prisma.mockSession.findUnique({ where: { id } });
  if (!s) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  // If already scored, return from DB
  if (s.perSubjectJson && s.scoreOverall != null) {
    const perSubject = JSON.parse(s.perSubjectJson);
    const flaggedSubjects = s.flaggedSubjects ? s.flaggedSubjects.split(',').filter(Boolean) : [];
    return NextResponse.json({
      scoreOverall: s.scoreOverall,
      perSubject,
      flaggedSubjects
    });
  }

  // Fallback: call submit to calculate scores
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const r = await fetch(new URL(`/api/mock/sessions/${id}/submit`, baseUrl), {
    method: 'POST'
  })
    .then(res => res.json())
    .catch(() => ({ scoreOverall: 0, perSubject: [], flaggedSubjects: [] }));

  return NextResponse.json(r);
}
