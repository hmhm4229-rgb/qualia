import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { normalizeTag } from '@/lib/tags';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const source = normalizeTag(body?.source || '');
  const target = normalizeTag(body?.target || '');
  const subject = body?.subject || null;
  if (!source || !target || source === target) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const qs = await prisma.question.findMany({
    where: {
      tags: { contains: source },
      ...(subject ? { subject: { key: subject } } : {})
    },
    select: { id: true, tags: true }
  });

  const updates = [];
  for (const q of qs) {
    const tagsArray = q.tags ? q.tags.split(',').filter(Boolean) : [];
    if (!tagsArray.includes(source)) continue; // 部分一致を除外

    const set = new Set(tagsArray);
    set.delete(source);
    set.add(target);
    const next = Array.from(set);
    const nextStr = next.join(',');
    if (nextStr !== q.tags) {
      updates.push(prisma.question.update({ where: { id: q.id }, data: { tags: nextStr } }));
    }
  }
  if (updates.length) await prisma.$transaction(updates);
  return NextResponse.json({ ok: true, affected: updates.length });
}
