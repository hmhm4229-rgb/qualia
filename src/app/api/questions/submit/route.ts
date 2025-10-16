import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { checksum } from '@/lib/similar';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const b = await req.json().catch(()=> ({}));
  const stem = String(b?.stem || '').trim();
  const qualificationId = String(b?.qualificationId || '');
  const subjectId = String(b?.subjectId || '');
  const choices = Array.isArray(b?.choices) ? b.choices : [];
  if (!stem || !choices.length || !qualificationId || !subjectId) {
    return NextResponse.json({ error:'bad_request' }, { status:400 });
  }

  const q = await prisma.question.create({
    data: {
      slug: `pending-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      stem,
      qualificationId,
      subjectId,
      status: 'pending',
      checksum: checksum(stem),
      createdBy: u.id,
      choices: {
        create: choices.map((c: { label: string; text: string; isCorrect: boolean })=>({
          label: String(c.label).toUpperCase(),
          text: String(c.text || ''),
          isCorrect: !!c.isCorrect
        }))
      }
    },
    select: { id:true }
  });
  return NextResponse.json({ ok:true, id: q.id });
}
