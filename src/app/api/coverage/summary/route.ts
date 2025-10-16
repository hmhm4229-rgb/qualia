import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { SUBJECT_LABEL, SubjectKey } from '@/lib/subjects';

type Hole = { subjectKey: SubjectKey; tag: string; seen: number; acc: number };

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const questions = await prisma.question.findMany({
    where: { status:'approved' },
    select: { id:true, subject: { select: { key:true } }, tags: true }
  });

  const totalBySubject: Record<SubjectKey, number> = { law:0, physchem:0, property_fire:0 };
  const tagUniverse: Record<SubjectKey, Set<string>> = { law:new Set(), physchem:new Set(), property_fire:new Set() };
  for (const q of questions) {
    const sk = (q.subject?.key || 'law') as SubjectKey;
    totalBySubject[sk] += 1;
    const tags = typeof q.tags === 'string' ? (q.tags ? JSON.parse(q.tags) : []) : (q.tags || []);
    for (const t of tags) tagUniverse[sk].add(t);
  }

  const answers = await prisma.drillAnswer.findMany({
    where: { userId: u.id },
    select: {
      isCorrect: true, questionId: true,
      question: { select: { subject: { select: { key:true } }, tags: true } }
    },
    orderBy: { createdAt:'desc' },
    take: 10_000
  });

  const seenQuestions = new Set<string>();
  const seenBySubject: Record<SubjectKey, Set<string>> = { law:new Set(), physchem:new Set(), property_fire:new Set() };
  const tagStats: Record<string, { subjectKey: SubjectKey; tag:string; seen:number; correct:number }> = {};

  for (const a of answers) {
    if (!seenQuestions.has(a.questionId)) {
      seenQuestions.add(a.questionId);
      const sk = (a.question?.subject?.key || 'law') as SubjectKey;
      seenBySubject[sk].add(a.questionId);
    }
    const sk = (a.question?.subject?.key || 'law') as SubjectKey;
    const tags = typeof a.question?.tags === 'string' ? (a.question.tags ? JSON.parse(a.question.tags) : []) : (a.question?.tags || []);
    for (const t of tags) {
      const k = `${sk}::${t}`;
      if (!tagStats[k]) tagStats[k] = { subjectKey: sk, tag: t, seen: 0, correct: 0 };
      tagStats[k].seen += 1;
      tagStats[k].correct += a.isCorrect ? 1 : 0;
    }
  }

  const totalAll = Object.values(totalBySubject).reduce((s,n)=>s+n,0) || 1;
  const coveredAll = (['law','physchem','property_fire'] as SubjectKey[]).reduce((s,sk)=> s + seenBySubject[sk].size, 0);
  const coverageOverall = Math.round(coveredAll / totalAll * 100);

  const subjects = (['law','physchem','property_fire'] as SubjectKey[]).map(sk => {
    const total = totalBySubject[sk] || 1;
    const cov = Math.round(seenBySubject[sk].size / total * 100);
    return { key: sk, label: SUBJECT_LABEL[sk], total, covered: seenBySubject[sk].size, coverage: cov };
  });

  const holes: Hole[] = [];
  for (const s of Object.values(tagStats)) {
    const acc = s.seen ? Math.round(s.correct / s.seen * 100) : 0;
    if (s.seen < 3) holes.push({ subjectKey: s.subjectKey, tag: s.tag, seen: s.seen, acc });
  }
  for (const s of Object.values(tagStats)) {
    const acc = s.seen ? Math.round(s.correct / s.seen * 100) : 0;
    if (s.seen >= 3 && acc < 60) holes.push({ subjectKey: s.subjectKey, tag: s.tag, seen: s.seen, acc });
  }

  const holesBySubject: Record<SubjectKey, Hole[]> = { law:[], physchem:[], property_fire:[] };
  for (const sk of (['law','physchem','property_fire'] as SubjectKey[])) {
    holesBySubject[sk] = holes.filter(h=>h.subjectKey===sk)
      .sort((a,b)=> (a.seen - b.seen) || (a.acc - b.acc))
      .slice(0,5);
  }

  const recommendations = (['law','physchem','property_fire'] as SubjectKey[])
    .map(sk => {
      const tags = holesBySubject[sk].map(h=>h.tag);
      if (!tags.length) return null;
      return { title: `${SUBJECT_LABEL[sk]}の弱点克服`, filters: { subject: sk, tags, limit: 20, wrongFirst: true } };
    })
    .filter(Boolean);

  return NextResponse.json({
    coverageOverall,
    subjects,
    holes: holesBySubject,
    recommendations
  });
}
