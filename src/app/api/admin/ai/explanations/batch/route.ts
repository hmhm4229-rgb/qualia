import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { llmGenerate } from '@/lib/llm';

const SYS = `あなたは日本の資格試験（危険物乙4）の解説筆者です。
- 小学生にも分かる日本語で、簡潔に。
- 構成: 「ポイント」「正解の理由」「他の選択肢が違う理由」「覚え方」
- 事実ベースで。曖昧なら「要出典」と記す。`;

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const b = await req.json().catch(()=> ({}));
  const subjectKey = String(b?.subjectKey || 'law'); // 'law'|'physchem'|'property_fire'
  const tags: string[] = Array.isArray(b?.tags) ? b.tags.filter(Boolean) : [];
  const onlyMissing = b?.onlyMissing !== false;   // 既存解説が無い問題のみ（既定）
  const limit = Math.min(100, Math.max(1, Number(b?.limit ?? 20)));
  const overwriteDraft = !!b?.overwriteDraft;     // 既存draftがあっても上書き

  // 対象問題の抽出
  const where: { status: string; subject: { key: string }; explanation?: null } = { status:'approved', subject: { key: subjectKey } };
  if (onlyMissing) where.explanation = null;

  const qs = await prisma.question.findMany({
    where, include: { choices: true, subject: { select: { name:true, key:true } } },
    take: limit, orderBy: { updatedAt: 'desc' }
  });

  let created=0, skipped=0, updated=0;
  const items: Array<{questionId: string; draftId: string; mode: string}>=[];
  for (const q of qs) {
    // タグフィルタリング（tags指定時のみ）
    let qTags: string[] = [];
    try {
      qTags = Array.isArray(q.tags) ? q.tags : (typeof q.tags === 'string' && q.tags ? JSON.parse(q.tags) : []);
    } catch {
      qTags = [];
    }
    if (tags.length > 0) {
      const hasAny = tags.some(t => qTags.includes(t));
      if (!hasAny) { skipped++; continue; }
    }

    // 既存の下書き
    const latest = await prisma.explanationDraft.findFirst({
      where: { questionId: q.id }, orderBy: { createdAt: 'desc' }
    });
    if (latest && !overwriteDraft) { skipped++; continue; }

    const correct = q.choices.find(c=>c.isCorrect)?.label || '?';
    const prompt = [
      `科目: ${q.subject?.name || q.subjectId}`,
      `問題: ${q.stem}`,
      `選択肢:\n${q.choices.map(c=>`${c.label}. ${c.text}`).join('\n')}`,
      `正解: ${correct}`,
      qTags?.length ? `タグ: ${qTags.join(', ')}` : '',
      q.explanation ? `既存の解説（参考）:\n${q.explanation}` : ''
    ].join('\n');

    const md = await llmGenerate({ user: prompt, system: SYS }).catch(()=> '（生成に失敗しました）');

    if (latest && overwriteDraft) {
      await prisma.explanationDraft.update({ where:{ id: latest.id }, data:{ draftMd: md, status:'draft' } });
      updated++;
      items.push({ questionId: q.id, draftId: latest.id, mode:'update' });
    } else {
      const d = await prisma.explanationDraft.create({
        data: { questionId: q.id, createdBy: u.id, status:'draft', model: process.env.AI_MODEL || 'gpt-4o-mini', prompt, draftMd: md }
      });
      created++;
      items.push({ questionId: q.id, draftId: d.id, mode:'create' });
    }
  }

  return NextResponse.json({ ok:true, total: qs.length, created, updated, skipped, items });
}
