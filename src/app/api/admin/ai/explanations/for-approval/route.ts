import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
  const url = new URL(req.url);
  const subjectKey = (url.searchParams.get('subject') || 'law');
  const tag = url.searchParams.get('tag') || '';

  const where: { status: string; question: { subject: { key: string } } } = {
    status: 'draft',
    question: {
      subject: { key: subjectKey }
    }
  };

  const drafts = await prisma.explanationDraft.findMany({
    where,
    include: { question: { select: { id:true, stem:true, explanation:true, tags:true, subject: { select: { key:true } } } } },
    orderBy: { createdAt: 'desc' },
    take: 100
  });

  // タグフィルタ（クライアント側で対応）
  let filtered = drafts;
  if (tag) {
    filtered = drafts.filter(d => {
      let qTags: string[] = [];
      try {
        qTags = Array.isArray(d.question.tags) ? d.question.tags : (typeof d.question.tags === 'string' && d.question.tags ? JSON.parse(d.question.tags) : []);
      } catch {
        qTags = [];
      }
      return qTags.includes(tag);
    });
  }

  const items = filtered.map(d => ({
    draftId: d.id,
    questionId: d.questionId,
    stem: d.question.stem,
    old: d.question.explanation || '',
    now: d.draftMd
  }));
  return NextResponse.json({ items });
}
