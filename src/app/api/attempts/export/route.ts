import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { parseDateRangeJST } from '@/lib/date-range';
import { getUserPlan, canUseCsv } from '@/lib/plan';

function csvEscape(value: unknown) {
  const str = value ?? '';
  const s = typeof str === 'string' ? str : String(str);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const plan = await getUserPlan(user.id);
  if (!canUseCsv(plan)) {
    return NextResponse.json({ error:'forbidden', message:'CSVエクスポートは有料プラン限定です' }, { status:403 });
  }

  const url = new URL(req.url);
  const type = (url.searchParams.get('type') || 'all') as 'all' | 'drill' | 'mock';
  const subject = url.searchParams.get('subject') || undefined;
  const { gte, lt } = parseDateRangeJST(url.searchParams.get('from'), url.searchParams.get('to'));

  const rows: Array<Record<string, unknown>> = [];
  const rangeFilter = gte || lt ? { createdAt: { ...(gte ? { gte } : {}), ...(lt ? { lt } : {}) } } : undefined;

  if (type === 'all' || type === 'drill') {
    const drillAnswers = await prisma.drillAnswer.findMany({
      where: {
        userId: user.id,
        ...(rangeFilter ?? {}),
        ...(subject ? { question: { subject: { key: subject } } } : {}),
      },
      include: {
        session: {
          select: {
            id: true,
            startedAt: true,
            endedAt: true,
            qualificationCode: true,
            subject: true,
          },
        },
        question: {
          select: {
            id: true,
            subject: { select: { key: true } },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
      take: 10000,
    });

    for (const answer of drillAnswers) {
      rows.push({
        attempt_id: answer.session?.id || '',
        kind: 'drill',
        started_at: answer.session?.startedAt?.toISOString() || '',
        ended_at: answer.session?.endedAt?.toISOString() || '',
        qualification: answer.session?.qualificationCode || 'otsu4',
        subject: answer.question?.subject?.key || answer.session?.subject || '',
        question_id: answer.questionId,
        correct: answer.isCorrect ? 1 : 0,
        latency_ms: answer.latencyMs ?? '',
        created_at: answer.createdAt.toISOString(),
      });
    }
  }

  if (type === 'all' || type === 'mock') {
    type MockAnswerExportRow = {
      session?: {
        id?: string | null;
        startedAt?: Date | null;
        endedAt?: Date | null;
        qualificationCode?: string | null;
      } | null;
      questionId: string;
      subjectKey?: string | null;
      isCorrect?: boolean | null;
      latencyMs?: number | null;
      createdAt: Date;
    };

    let mockAnswers: MockAnswerExportRow[] | undefined;
    if (typeof prisma.mockAnswer?.findMany === 'function') {
      const result = await prisma.mockAnswer.findMany({
        where: {
          userId: user.id,
          ...(rangeFilter ?? {}),
          ...(subject ? { subjectKey: subject } : {}),
        },
        include: {
          session: {
            select: {
              id: true,
              startedAt: true,
              endedAt: true,
              qualificationCode: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
        take: 10000,
      });
      mockAnswers = result.map((row) => ({
        session: row.session,
        questionId: row.questionId,
        subjectKey: row.subjectKey,
        isCorrect: row.isCorrect,
        latencyMs: row.latencyMs,
        createdAt: row.createdAt,
      }));
    }

    if (Array.isArray(mockAnswers)) {
      for (const answer of mockAnswers) {
        rows.push({
          attempt_id: answer.session?.id || '',
          kind: 'mock',
          started_at: answer.session?.startedAt?.toISOString() || '',
          ended_at: answer.session?.endedAt?.toISOString() || '',
          qualification: answer.session?.qualificationCode || 'otsu4',
          subject: answer.subjectKey || '',
          question_id: answer.questionId,
          correct: answer.isCorrect ? 1 : 0,
          latency_ms: answer.latencyMs ?? '',
          created_at: answer.createdAt.toISOString(),
        });
      }
    }
  }

  const header = [
    'attempt_id',
    'kind',
    'started_at',
    'ended_at',
    'qualification',
    'subject',
    'question_id',
    'correct',
    'latency_ms',
    'created_at',
  ];
  const lines = [header.join(',')];
  for (const row of rows) {
    lines.push(header.map((key) => csvEscape(row[key])).join(','));
  }
  const csv = lines.join('\n');

  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="qualia_attempts_${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
