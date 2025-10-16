import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jstStartOfDay, jstEndOfDay } from '@/lib/time';
import { toCsvRow, withBom } from '@/lib/csv';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const from = url.searchParams.get('from');       // YYYY-MM-DD（JST）
  const to   = url.searchParams.get('to');
  const subject = url.searchParams.get('subject') || 'all'; // law|physchem|property_fire|all
  const kind = url.searchParams.get('kind') || 'all';       // drill|mock|all
  const detail = url.searchParams.get('detail') || 'summary'; // summary|answers
  const qCode = url.searchParams.get('qualification') || 'otsu4';

  if (!from || !to) {
    return NextResponse.json({ error:'from/to required (YYYY-MM-DD)' }, { status:400 });
  }

  const fromUTC = jstStartOfDay(from);
  const toUTC = jstEndOfDay(to);

  // ===== summary: attempts（無ければ drill_sessions/mock_sessions から近似） =====
  if (detail === 'summary') {
    // attempts がある前提の最小実装
    const where: {
      startedAt: { gte: Date; lte: Date };
      qualificationCode: string;
      kind?: string;
    } = {
      startedAt: { gte: fromUTC, lte: toUTC },
      qualificationCode: qCode
    };
    if (kind !== 'all') where.kind = kind;

    const items = await prisma.attempt.findMany({
      where,
      orderBy: { startedAt: 'asc' },
      take: 100000
    });

    const header = toCsvRow([
      'attempt_id','user_id','kind','qualification','subject_key',
      'started_at','ended_at','questions','correct','score_overall','duration_sec'
    ]);

    const rows = items.map((a)=> toCsvRow([
      a.id, a.userId, a.kind, a.qualificationCode || qCode, '',
      a.startedAt?.toISOString(), a.endedAt?.toISOString(), '',
      '', a.scoreOverall ?? '', ''
    ]));

    const body = withBom([header, ...rows].join('\r\n'));
    return new NextResponse(body, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="qualia_summary_${from}_${to}.csv"`
      }
    });
  }

  // ===== answers: drill_answers を行単位で出力 =====
  const whereAns: {
    createdAt: { gte: Date; lte: Date };
  } = {
    createdAt: { gte: fromUTC, lte: toUTC },
  };

  const include = {
    question: { select: { id:true, qualification:{ select:{ code:true }}, subject:{ select:{ key:true, name:true } } } }
  };

  const answers = await prisma.drillAnswer.findMany({
    where: whereAns,
    include,
    orderBy: { createdAt: 'asc' },
    take: 100000
  });

  const header = toCsvRow([
    'answer_id','user_id','attempt_id','created_at',
    'qualification','subject_key','question_id','choice_id',
    'is_correct','latency_ms'
  ]);

  const rows = answers
    .filter(a=>{
      const okQ = (a.question?.qualification?.code || qCode) === qCode;
      const okS = (subject==='all') || (a.question?.subject?.key === subject);
      const okK = (kind==='all' || kind==='drill'); // answersはドリルのみ
      return okQ && okS && okK;
    })
    .map((a)=> toCsvRow([
      a.id, a.userId, a.sessionId || '',
      a.createdAt?.toISOString(),
      a.question?.qualification?.code || '',
      a.question?.subject?.key || '',
      a.questionId, a.choiceId,
      a.isCorrect ? 1 : 0, a.latencyMs ?? ''
    ]));

  const body = withBom([header, ...rows].join('\r\n'));
  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="qualia_answers_${from}_${to}.csv"`
    }
  });
}
