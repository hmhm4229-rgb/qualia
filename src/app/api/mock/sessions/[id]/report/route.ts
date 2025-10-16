import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { SUBJECT_LABEL, SubjectKey } from '@/lib/subjects';

type TagStat = { tag: string; total: number; correct: number; acc: number; subjectKey: SubjectKey };

function pickTopWeak(tags: TagStat[], minTrials = 3, topN = 5) {
  return tags
    .filter(t => t.total >= minTrials)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, topN);
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await getAuthedUser(_req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  // 1) モック本体
  const ms = await prisma.mockSession.findFirst({
    where: { id, userId: u.id },
    select: {
      id: true,
      qualificationCode: true,
      startedAt: true,
      endedAt: true,
      scoreOverall: true,
      perSubjectJson: true,
      flaggedSubjects: true
    }
  });
  if (!ms) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  // 2) 直近の回答履歴（最大200件）からタグ別集計（科目も使う）
  const answers = await prisma.drillAnswer.findMany({
    where: { userId: u.id },
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      isCorrect: true,
      question: { select: { tags: true, subject: { select: { key: true } } } }
    }
  });

  const tagStats: Record<string, TagStat> = {};
  for (const a of answers) {
    const subjectKey = (a.question?.subject?.key || 'law') as SubjectKey;
    const tags = (a.question?.tags || []) as string[];
    for (const t of tags) {
      const k = `${subjectKey}::${t}`;
      if (!tagStats[k]) {
        tagStats[k] = { tag: t, total: 0, correct: 0, acc: 0, subjectKey };
      }
      tagStats[k].total += 1;
      tagStats[k].correct += a.isCorrect ? 1 : 0;
    }
  }
  const tagList: TagStat[] = Object.values(tagStats).map(x => ({
    ...x,
    acc: x.total ? Math.round((x.correct / x.total) * 100) : 0
  }));

  // 3) 科目別スコア（mock_sessions.perSubjectJson を優先）
  let perSubject: Record<string, number> = {};
  try {
    perSubject = ms.perSubjectJson ? JSON.parse(ms.perSubjectJson) : {};
  } catch {
    perSubject = {};
  }
  const subjects: Array<{ key: SubjectKey; label: string; score: number }> = (
    ['law', 'physchem', 'property_fire'] as SubjectKey[]
  ).map(k => ({ key: k, label: SUBJECT_LABEL[k], score: Number(perSubject?.[k] ?? 0) }));

  // 4) 推奨ドリル（弱科目→弱タグTop）
  let flaggedParsed: SubjectKey[] = [];
  try {
    flaggedParsed = ms.flaggedSubjects ? JSON.parse(ms.flaggedSubjects) : [];
  } catch {
    flaggedParsed = [];
  }
  const flagged = flaggedParsed.length
    ? flaggedParsed
    : subjects.filter(s => s.score < 60).map(s => s.key);
  const weakBySubject: Record<SubjectKey, TagStat[]> = { law: [], physchem: [], property_fire: [] };
  for (const k of flagged as SubjectKey[]) {
    weakBySubject[k] = pickTopWeak(tagList.filter(x => x.subjectKey === k));
  }

  // 推奨filters（各科目でタグ2~3件を束ねて20問）
  const recommendations = (flagged as SubjectKey[])
    .filter(k => weakBySubject[k].length)
    .map(k => ({
      title: `${SUBJECT_LABEL[k]}の弱点克服`,
      filters: {
        subject: k,
        tags: weakBySubject[k].map(t => t.tag),
        wrongFirst: true,
        limit: 20
      }
    }));

  return NextResponse.json({
    id: ms.id,
    startedAt: ms.startedAt,
    endedAt: ms.endedAt,
    scoreOverall: ms.scoreOverall ?? 0,
    subjects, // [{key,label,score}]
    tags: tagList, // [{tag,total,correct,acc,subjectKey}]
    recommendations // [{title, filters:{subject,tags[],wrongFirst,limit}}]
  });
}
