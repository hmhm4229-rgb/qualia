import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

type Subject = 'law'|'physchem'|'property_fire';
const SUBJECTS: Subject[] = ['law','physchem','property_fire'];

function pickTop(tagsMap: Map<string,{wrong:number; total:number}>, topN: number) {
  const arr = Array.from(tagsMap.entries()).map(([tag,v])=>{
    const acc = v.total ? (1 - v.wrong/v.total) : 0.5;
    const weakness = 1 - acc;
    return { tag, weakness, total: v.total };
  });
  return arr
    .sort((a,b) => b.weakness - a.weakness || b.total - a.total)
    .slice(0, topN)
    .map(x=>x.tag);
}

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ subjects: SUBJECTS, tags: [], matrix: [] });

  const url = new URL(req.url);
  const top = Math.max(3, Math.min(20, Number(url.searchParams.get('top')) || 8));
  const limit = 300;

  const answers = await prisma.drillAnswer.findMany({
    where: { userId: u.id },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { question: { include: { subject: true } } },
  });

  const tagAll = new Map<string,{wrong:number; total:number}>();
  for (const a of answers) {
    const q: { tags?: string[]; explanation?: string } = a.question as unknown as { tags?: string[]; explanation?: string };
    let tags = q.tags || [];
    if (!tags.length && q.explanation) {
      const m = q.explanation.match(/\[tags:\s*([^\]]+)\]/i);
      if (m) tags = m[1].split(/\|/).map(s=>s.trim()).filter(Boolean);
    }
    if (!Array.isArray(tags) || !tags.length) continue;
    for (const t of tags) {
      const row = tagAll.get(t) || { wrong:0, total:0 };
      row.total += 1;
      if (!a.isCorrect) row.wrong += 1;
      tagAll.set(t, row);
    }
  }
  let tagsPicked = pickTop(tagAll, top);
  if (tagsPicked.length === 0) {
    tagsPicked = ['燃焼'];
  }

  const indexTag = new Map(tagsPicked.map((t,i)=>[t,i]));
  const indexSub = new Map(SUBJECTS.map((s,i)=>[s,i]));
  const acc = Array.from({length: tagsPicked.length}, ()=> Array.from({length: SUBJECTS.length}, ()=> ({total:0, correct:0})));

  for (const a of answers) {
    const q2: { subject: { key: string }; tags?: string[]; explanation?: string } = a.question as unknown as { subject: { key: string }; tags?: string[]; explanation?: string };
    const sIdx = indexSub.get(q2.subject.key as Subject);
    if (sIdx === undefined) continue;
    let tags = q2.tags || [];
    if (!tags.length && q2.explanation) {
      const m2 = q2.explanation.match(/\[tags:\s*([^\]]+)\]/i);
      if (m2) tags = m2[1].split(/\|/).map(s=>s.trim()).filter(Boolean);
    }
    if (tags.length === 0 && tagsPicked.length === 1 && tagsPicked[0] === '燃焼') {
      tags = ['燃焼'];
    }
    for (const t of tags) {
      const r = indexTag.get(t);
      if (r === undefined) continue;
      acc[r][sIdx].total += 1;
      if (a.isCorrect) acc[r][sIdx].correct += 1;
    }
  }

  const matrix = acc.map(row => row.map(cell => {
    const a = cell.total ? Math.round((cell.correct/cell.total)*100) : 0;
    return { acc: a, total: cell.total, weakness: 100 - a };
  }));

  return NextResponse.json({ subjects: SUBJECTS, tags: tagsPicked, matrix });
}
