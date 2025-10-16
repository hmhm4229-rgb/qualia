import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { normalizeTag, uniq } from '@/lib/tags';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const from = normalizeTag(body?.from || '');
  const to = normalizeTag(body?.to || '');
  const subject = body?.subject || null;
  if (!from || !to || from === to) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const qs = await prisma.question.findMany({
    where: {
      tags: { contains: from },
      ...(subject ? { subject: { key: subject } } : {})
    },
    select: { id: true, tags: true }
  });

  const updates = [];
  for (const q of qs) {
    const tagsArray = q.tags ? q.tags.split(',').filter(Boolean) : [];
    if (!tagsArray.includes(from)) continue; // 部分一致を除外

    const next = uniq(tagsArray.map(t => (t === from ? to : t)));
    const nextStr = next.join(',');
    if (nextStr !== q.tags) {
      updates.push(prisma.question.update({ where: { id: q.id }, data: { tags: nextStr } }));
    }
  }
  if (updates.length) await prisma.$transaction(updates);
  return NextResponse.json({ ok: true, affected: updates.length });
}
