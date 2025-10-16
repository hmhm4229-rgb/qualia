import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import type { QuestionInput } from '@/lib/question-types';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.res;

  const { id } = await params;

  const q = await prisma.question.findUnique({
    where: { id },
    include: { subject:{ select:{ key:true } }, choices: true }
  });
  if (!q) return NextResponse.json({ error:'not_found' }, { status:404 });
  const tagsArray = typeof q.tags === 'string' ? q.tags.split(',').filter(Boolean) : [];
  return NextResponse.json({
    id:q.id, slug:q.slug, subjectKey:q.subject?.key, stem:q.stem, explanation:q.explanation, difficulty:q.difficulty, tags:tagsArray,
    choices: q.choices.sort((a,b)=> a.label.localeCompare(b.label)).map(c=>({ id:c.id, label:c.label, text:c.text, isCorrect:c.isCorrect }))
  });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.res;

  const { id } = await params;

  const body = await req.json().catch(()=> ({})) as QuestionInput;
  if (!body?.stem) return NextResponse.json({ error:'stem_required' }, { status:400 });
  if (!Array.isArray(body.choices) || body.choices.length!==4 || body.choices.filter(c=>c.isCorrect).length!==1)
    return NextResponse.json({ error:'choices_invalid' }, { status:400 });

  const qual = await prisma.qualification.findUnique({ where: { code: 'otsu4' } });
  if (!qual) return NextResponse.json({ error:'qualification_not_found' }, { status:400 });
  const subj = await prisma.subject.findFirst({ where: { qualificationId: qual.id, key: body.subjectKey } });
  if (!subj) return NextResponse.json({ error:'subject_not_found' }, { status:400 });

  const tagsStr = (body.tags||[]).filter(Boolean).join(',');
  await prisma.choice.deleteMany({ where: { questionId: id } });
  const q = await prisma.question.update({
    where: { id },
    data: {
      slug: body.slug,
      subjectId: subj.id,
      stem: body.stem, explanation: body.explanation||'', difficulty: Math.max(1,Math.min(5, Math.round(Number(body.difficulty||2)))),
      tags: tagsStr,
      choices: { create: body.choices.map(c=>({ label:c.label, text:c.text, isCorrect: !!c.isCorrect })) }
    },
    include: { choices:true }
  });
  return NextResponse.json({ ok:true, id:q.id });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.res;

  const { id } = await params;

  const body = await req.json().catch(() => ({}));
  const difficultyRaw = body?.difficulty;
  const subjectKey = body?.subjectKey ? String(body.subjectKey) : undefined;
  const tagsInput = body?.tags;

  // タグの正規化
  function normTags(input: string | string[] | null | undefined): string {
    if (!input) return '';
    const csv = Array.isArray(input) ? input.join(',') : String(input);
    return csv.split(/[,|]/).map(s => s.trim()).filter(Boolean).join(',');
  }

  const data: Record<string, unknown> = {};

  if (difficultyRaw !== undefined) {
    const d = Math.round(Number(difficultyRaw));
    if (!Number.isFinite(d) || d < 1 || d > 5) {
      return NextResponse.json({ error: 'invalid_difficulty' }, { status: 400 });
    }
    data.difficulty = d;
  }

  if (tagsInput !== undefined) {
    data.tags = normTags(tagsInput);
  }

  if (subjectKey) {
    // 科目の存在確認
    const qual = await prisma.qualification.findUnique({ where: { code: 'otsu4' } });
    if (!qual) return NextResponse.json({ error: 'qualification_not_found' }, { status: 400 });
    const subj = await prisma.subject.findFirst({ where: { qualificationId: qual.id, key: subjectKey } });
    if (!subj) return NextResponse.json({ error: 'subject_not_found' }, { status: 400 });
    data.subjectId = subj.id;
  }

  try {
    const q = await prisma.question.update({
      where: { id },
      data,
      include: { subject: { select: { key: true } } }
    });
    const tagsArray = typeof q.tags === 'string' ? q.tags.split(',').filter(Boolean) : [];
    return NextResponse.json({
      ok: true,
      id: q.id,
      difficulty: q.difficulty,
      tags: tagsArray,
      subjectKey: q.subject?.key
    });
  } catch (e: unknown) {
    console.error('PATCH question error:', e);
    return NextResponse.json({ error: 'update_failed' }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.res;

  const { id } = await params;

  await prisma.choice.deleteMany({ where: { questionId: id } });
  await prisma.question.delete({ where: { id } });
  return NextResponse.json({ ok:true });
}
