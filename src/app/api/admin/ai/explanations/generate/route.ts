import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { llmGenerate } from '@/lib/llm';
import { getAuthedUser } from '@/lib/authn';

const SYS = `あなたは日本の資格試験（危険物乙4）の解説筆者です。
- 小学生にも分かる日本語で、簡潔に。
- 構成: 「ポイント」「正解の理由」「他の選択肢が違う理由」「覚え方」
- 事実ベースで。曖昧なら「要出典」と記す。`;

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const b = await req.json().catch(()=> ({}));
  const qid = String(b?.questionId || '');
  if (!qid) return NextResponse.json({ error:'bad_request' }, { status:400 });

  const q = await prisma.question.findUnique({
    where: { id: qid },
    include: { choices: { select:{ label:true, text:true, isCorrect:true } }, subject:{ select:{ key:true, name:true } } }
  });
  if (!q) return NextResponse.json({ error:'not_found' }, { status:404 });

  const correct = q.choices.find(c=>c.isCorrect)?.label || '?';
  const tags = Array.isArray(q.tags) ? q.tags : (q.tags ? JSON.parse(q.tags as string).catch(()=>[]) : []);
  const prompt = [
    `科目: ${q.subject?.name || q.subjectId}`,
    `問題: ${q.stem}`,
    `選択肢:\n${q.choices.map(c=>`${c.label}. ${c.text}`).join('\n')}`,
    `正解: ${correct}`,
    tags?.length ? `タグ: ${tags.join(', ')}` : '',
    q.explanation ? `既存の解説（参考）:\n${q.explanation}` : ''
  ].join('\n');

  const md = await llmGenerate({ user: prompt, system: SYS }).catch(()=> '（生成に失敗しました）');
  const draft = await prisma.explanationDraft.create({
    data: {
      questionId: q.id,
      createdBy: u.id,
      status: 'draft',
      model: process.env.AI_MODEL || 'gpt-4o-mini',
      prompt,
      draftMd: String(md || '')
    }
  });

  return NextResponse.json({ ok:true, draftId: draft.id });
}
