import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { getHolesTop, buildWeekTimeline } from '@/lib/roadmap';

const SUBJECT_LABEL: Record<string, string> = { law:'法令', physchem:'物理・化学', property_fire:'性質・消火' };

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  const settings = await prisma.userPref.findUnique({ where:{ userId: u.id } });
  const today = new Date();
  const defaultExam = new Date(today.getTime() + 30*24*60*60*1000);
  const examDate = settings?.examDate ?? defaultExam;

  const daysToExam = Math.max(1, Math.ceil((examDate.getTime() - today.getTime())/(24*60*60*1000)));
  // 目標（無ければ簡易既定）
  const targetQ = settings?.targetQuestionsPerDay ?? 20;
  const targetMin = settings?.targetMinutesPerDay ?? 20;

  // 穴タグ
  const holes = await getHolesTop(u.id);
  const recs = Object.entries(holes)
    .filter(([,tags]) => (tags as string[]).length>0)
    .map(([sk, tags]) => ({
      title: `${SUBJECT_LABEL[sk] || sk}の補強`,
      filters: { subject: sk, tags, limit: 20, wrongFirst: true }
    }));

  return NextResponse.json({
    examDate: examDate.toISOString(),
    daysToExam,
    target: { questionsPerDay: targetQ, minutesPerDay: targetMin },
    today: [
      recs[0] ?? { title:'混合ドリル（20問）', filters:{ limit:20 } }
    ],
    thisWeek: [
      ...(recs.slice(0,2)),
      ...(daysToExam>=4 ? [{ title:'今週の模試（45分）', kind:'mock' }] : [])
    ],
    untilExam: buildWeekTimeline(daysToExam)
  });
}
