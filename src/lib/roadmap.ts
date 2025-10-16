import { prisma } from '@/lib/prisma';

type SubjectKey = 'law'|'physchem'|'property_fire';
const SUBJECT_LABEL: Record<SubjectKey,string> = { law:'法令', physchem:'物理・化学', property_fire:'性質・消火' };

export async function getHolesTop(uId: string) {
  // 直近回答から露出/正答率の低いタグ上位を抽出（Coverageの簡易版）
  const answers = await prisma.drillAnswer.findMany({
    where: { userId: uId },
    select: { isCorrect:true, questionId:true, question:{ select:{ subject:{ select:{ key:true } }, tags:true } } },
    orderBy: { createdAt: 'desc' }, take: 10_000
  });
  const stats: Record<string, { subjectKey: SubjectKey; tag:string; seen:number; correct:number }> = {};
  for (const a of answers) {
    const sk = (a.question?.subject?.key || 'law') as SubjectKey;
    let tags: string[] = [];
    try {
      if (typeof a.question?.tags === 'string') {
        if (a.question.tags.trim()) {
          tags = JSON.parse(a.question.tags);
        }
      } else if (Array.isArray(a.question?.tags)) {
        tags = a.question.tags;
      }
    } catch {
      tags = [];
    }
    for (const t of tags) {
      const k = `${sk}::${t}`;
      if (!stats[k]) stats[k] = { subjectKey: sk, tag: t, seen: 0, correct: 0 };
      stats[k].seen++;
      stats[k].correct += a.isCorrect ? 1 : 0;
    }
  }
  const rows = Object.values(stats).map(s => ({ ...s, acc: s.seen ? Math.round(s.correct/s.seen*100) : 0 }));
  // 露出<3優先→正答率<60
  const holes = rows
    .sort((a,b)=> (a.seen - b.seen) || (a.acc - b.acc))
    .filter(r => r.seen < 3 || r.acc < 60);
  // 科目別に最大3タグずつ
  const by: Record<SubjectKey, string[]> = { law:[], physchem:[], property_fire:[] };
  for (const h of holes) {
    if (by[h.subjectKey].length < 3) by[h.subjectKey].push(h.tag);
  }
  return by;
}

export function buildWeekTimeline(daysToExam: number) {
  const weeks = Math.max(1, Math.ceil(daysToExam/7));
  const out: Array<{ week:number; title:string; actions:string[] }> = [];
  for (let w=1; w<=weeks; w++){
    const isFinal = w===weeks;
    const actions = [];
    if (w===1) actions.push('弱点補強20問×3日');
    if (w>=2) actions.push('模試 1回');
    if (isFinal) actions.push('総復習（前日：軽め）');
    out.push({ week:w, title:`第${w}週`, actions });
  }
  return out;
}
