import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const subject = url.searchParams.get('subject'); // law|physchem|property_fire|undefined
  const q = (url.searchParams.get('q') || '').trim();

  const rows = await prisma.question.findMany({
    where: {
      ...(subject ? { subject: { key: subject } } : {})
    },
    select: { tags: true, subject: { select: { key: true } } }
  });

  const map = new Map<string, { count: number; by: { [k: string]: number } }>();
  for (const r of rows) {
    const tagsArray = typeof r.tags === 'string' ? r.tags.split(',').filter(Boolean) : Array.isArray(r.tags) ? r.tags : [];
    for (const t of tagsArray) {
      if (!t) continue;
      const key = t;
      const row = map.get(key) || { count: 0, by: {} };
      row.count += 1;
      const s = r.subject?.key || 'unknown';
      row.by[s] = (row.by[s] || 0) + 1;
      map.set(key, row);
    }
  }
  let items = Array.from(map.entries()).map(([tag, v]) => ({ tag, count: v.count, by: v.by }));
  if (q) items = items.filter(x => x.tag.includes(q));
  items.sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  return NextResponse.json({ items });
}
