import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { llmGenerate } from '@/lib/llm';

export async function POST(req: Request, { params }: { params: Promise<{ id:string }> }) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const { id } = await params;
  const b = await req.json().catch(()=> ({}));
  const action = String(b?.action || '');
  const draft = await prisma.explanationDraft.findUnique({ where:{ id } });
  if (!draft) return NextResponse.json({ error:'not_found' }, { status:404 });

  if (action === 'approve') {
    await prisma.$transaction(async (tx)=>{
      await tx.question.update({ where:{ id: draft.questionId }, data:{ explanation: draft.draftMd } });
      await tx.explanationDraft.update({ where:{ id: draft.id }, data:{ status:'approved', reviewerId: u.id, reviewedAt: new Date() } });
    });
    return NextResponse.json({ ok:true, status:'approved' });
  }
  if (action === 'reject') {
    await prisma.explanationDraft.update({ where:{ id: draft.id }, data:{ status:'rejected', reviewerId: u.id, reviewedAt: new Date() } });
    return NextResponse.json({ ok:true, status:'rejected' });
  }
  if (action === 'regenerate') {
    // 同じプロンプトで再生成→既存ドラフトを draft のまま上書き
    const md = await llmGenerate({ user: draft.prompt || '' }).catch(()=> '（再生成に失敗）');
    await prisma.explanationDraft.update({ where:{ id: draft.id }, data:{ draftMd: String(md || ''), updatedAt: new Date(), status:'draft' } });
    return NextResponse.json({ ok:true, status:'draft' });
  }
  return NextResponse.json({ error:'bad_request' }, { status:400 });
}
