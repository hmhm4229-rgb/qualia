import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

type Body = { subject?: string; qualificationCode?: string };

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  const body = (await req.json().catch(() => ({}))) as Body;
  const subject = (body.subject || 'law').toString();
  const qualificationCode = (body.qualificationCode || 'otsu4').toString();
  const sess = await prisma.drillSession.create({
    data: { subject, qualificationCode, userId: u?.id ?? null },
    select: { id: true, subject: true, qualificationCode: true, startedAt: true },
  });
  return NextResponse.json({ sessionId: sess.id, ...sess });
}

