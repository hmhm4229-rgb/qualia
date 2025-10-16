import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import type { QuestionInput } from '@/lib/question-types';

function normInt(v:unknown,d=2){ const n=Number(v); return Number.isFinite(n)? Math.max(1,Math.min(5,Math.round(n))):d; }
const SUBJECTS = new Set(['law','physchem','property_fire']);
const LABELS = ['A','B','C','D'] as const;

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.res;

  const url = new URL(req.url);
  const q = (url.searchParams.get('q') || '').trim();
  const subject = url.searchParams.get('subject') || '';
  const tag = (url.searchParams.get('tag') || '').trim();

  // 新: page/pageSize（limit は後方互換として pageSize に流用）
  const pageParam = Number(url.searchParams.get('page') || '1');
  const limitCompat = Number(url.searchParams.get('limit') || '0');
  const pageSizeParam = Number(url.searchParams.get('pageSize') || (limitCompat || 50));
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.min(pageParam, 5000) : 1;
  const pageSize = Number.isFinite(pageSizeParam) ? Math.max(10, Math.min(pageSizeParam, 100)) : 50;
  const skip = (page - 1) * pageSize;

  const whereBase = {
    ...(q ? {
      OR: [
        { slug: { contains: q } },
        { stem: { contains: q } },
        { tags: { contains: q } }
      ]
    } : {}),
    ...(subject ? { subject: { key: subject } } : {}),
    ...(tag ? { tags: { contains: tag } } : {}),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const whereClause = whereBase as any;
  const [total, rows] = await Promise.all([
    prisma.question.count({ where: whereClause }),
    prisma.question.findMany({
      where: whereClause,
      select: { id:true, slug:true, stem:true, tags:true, difficulty:true, updatedAt:true, subject: { select:{ key:true } } },
      orderBy: [{ updatedAt:'desc' }, { id:'desc' }],
      skip,
      take: pageSize
    })
  ]);

  const items = rows.map(r => ({
    id: r.id, slug: r.slug, subjectKey: r.subject?.key, stem: r.stem,
    tags: typeof r.tags === 'string' ? r.tags.split(',').filter(Boolean) : [],
    difficulty: r.difficulty, updatedAt: r.updatedAt
  }));
  const hasMore = skip + items.length < total;

  return NextResponse.json({ items, total, page, pageSize, hasMore });
}

export async function POST(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.res;

  const body = await req.json().catch(()=> ({}));
  const input = body as QuestionInput;

  // 検証
  if (!input?.slug) return NextResponse.json({ error:'slug_required' }, { status:400 });
  if (!SUBJECTS.has(input?.subjectKey)) return NextResponse.json({ error:'subject_invalid' }, { status:400 });
  if (!input?.stem) return NextResponse.json({ error:'stem_required' }, { status:400 });
  const ch = Array.isArray(input?.choices) ? input.choices : [];
  if (ch.length !== 4 || !LABELS.every(L => ch.some((c)=>c.label===L))) return NextResponse.json({ error:'choices_must_be_A_B_C_D' }, { status:400 });
  if (ch.filter((c)=>c.isCorrect).length !== 1) return NextResponse.json({ error:'one_correct_required' }, { status:400 });

  const difficulty = normInt(input?.difficulty, 2);
  const tagsArray = Array.isArray(input?.tags) ? input.tags.filter((t:string)=>!!t?.trim()) : [];
  const tagsStr = tagsArray.join(',');

  // upsert by slug（互換）
  const exist = await prisma.question.findUnique({ where: { slug: input.slug } }).catch(()=>null);
  if (!exist) {
    const qual = await prisma.qualification.findUnique({ where: { code: 'otsu4' } });
    if (!qual) return NextResponse.json({ error:'qualification_not_found' }, { status:400 });
    const subj = await prisma.subject.findFirst({ where: { qualificationId: qual.id, key: input.subjectKey } });
    if (!subj) return NextResponse.json({ error:'subject_not_found' }, { status:400 });

    const q = await prisma.question.create({
      data: {
        slug: input.slug,
        qualificationId: qual.id,
        subjectId: subj.id,
        stem: input.stem, explanation: input.explanation || '', difficulty, tags: tagsStr,
        choices: { create: ch.map((c)=>({ label:c.label, text:c.text, isCorrect: !!c.isCorrect })) }
      },
      include: { choices:true }
    });
    return NextResponse.json({ ok:true, id:q.id, created:true });
  } else {
    const qual = await prisma.qualification.findUnique({ where: { code: 'otsu4' } });
    if (!qual) return NextResponse.json({ error:'qualification_not_found' }, { status:400 });
    const subj = await prisma.subject.findFirst({ where: { qualificationId: qual.id, key: input.subjectKey } });
    if (!subj) return NextResponse.json({ error:'subject_not_found' }, { status:400 });

    await prisma.choice.deleteMany({ where: { questionId: exist.id } });
    const q = await prisma.question.update({
      where: { id: exist.id },
      data: {
        subjectId: subj.id,
        stem: input.stem, explanation: input.explanation || '', difficulty, tags: tagsStr,
        choices: { create: ch.map((c)=>({ label:c.label, text:c.text, isCorrect: !!c.isCorrect })) }
      },
      include: { choices:true }
    });
    return NextResponse.json({ ok:true, id:q.id, updated:true });
  }
}
