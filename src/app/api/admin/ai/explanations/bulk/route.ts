import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { llmGenerate } from '@/lib/llm';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const b = await req.json().catch(()=> ({}));
  const action = String(b?.action || '');
  const ids: string[] = Array.isArray(b?.draftIds) ? b.draftIds : [];
  if (!action || ids.length===0) return NextResponse.json({ error:'bad_request' }, { status:400 });

  if (action==='approve') {
    await prisma.$transaction(async (tx)=>{
      for (const id of ids) {
        const d = await tx.explanationDraft.findUnique({ where:{ id } });
        if (!d) continue;
        await tx.question.update({ where:{ id: d.questionId }, data:{ explanation: d.draftMd } });
        await tx.explanationDraft.update({ where:{ id }, data:{ status:'approved', reviewerId: u.id, reviewedAt: new Date() } });
      }
    });
    return NextResponse.json({ ok:true, count: ids.length });
  }
  if (action==='reject') {
    await prisma.explanationDraft.updateMany({ where:{ id: { in: ids } }, data:{ status:'rejected', reviewerId: u.id, reviewedAt: new Date() } });
    return NextResponse.json({ ok:true, count: ids.length });
  }
  if (action==='regenerate') {
    for (const id of ids) {
      const d = await prisma.explanationDraft.findUnique({ where:{ id } });
      if (!d) continue;
      const md = await llmGenerate({ user: d.prompt || '' }).catch(()=> '（再生成に失敗）');
      await prisma.explanationDraft.update({ where:{ id }, data:{ draftMd: md, status:'draft' } });
    }
    return NextResponse.json({ ok:true, count: ids.length });
  }
  return NextResponse.json({ error:'bad_request' }, { status:400 });
}
