import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { toCsv, parseRange } from '@/lib/csv';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const type = (url.searchParams.get('type') || 'answers').toLowerCase(); // 'answers' | 'attempts'
  const { from, to } = parseRange(url.searchParams.get('from'), url.searchParams.get('to'));

  // 範囲制限（最大90日）
  const maxMs = 90 * 24 * 60 * 60 * 1000;
  if (to.getTime() - from.getTime() > maxMs) {
    return NextResponse.json(
      { error: 'range_too_large', message: '期間は90日以内にしてください。' },
      { status: 413 }
    );
  }

  let csv = '';
  const filename = `qualia_${type}_${from.toISOString().slice(0, 10)}_${to.toISOString().slice(0, 10)}.csv`;

  if (type === 'answers') {
    // 回答ごと（科目/タグ付き）
    const rows = await prisma.drillAnswer.findMany({
      where: { userId: u.id, createdAt: { gte: from, lte: to } },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        sessionId: true,
        questionId: true,
        isCorrect: true,
        latencyMs: true,
        createdAt: true,
        question: {
          select: {
            qualificationId: true,
            subject: { select: { key: true, name: true } },
            tags: true,
            difficulty: true
          }
        }
      },
      take: 100_000
    });

    const mapped = rows.map(r => {
      // Parse tags if it's a string (SQLite stores as JSON string)
      let tagsArray: string[] = [];
      if (r.question?.tags) {
        if (typeof r.question.tags === 'string') {
          try {
            tagsArray = JSON.parse(r.question.tags);
          } catch {
            tagsArray = [];
          }
        } else if (Array.isArray(r.question.tags)) {
          tagsArray = r.question.tags;
        }
      }

      return {
        answer_id: r.id,
        session_id: r.sessionId || '',
        kind: 'drill',
        qualification: r.question?.qualificationId || '',
        subject_key: r.question?.subject?.key || '',
        subject_name: r.question?.subject?.name || '',
        question_id: r.questionId,
        tags: tagsArray.join('|'),
        difficulty: r.question?.difficulty ?? '',
        correct: r.isCorrect ? 1 : 0,
        latency_ms: r.latencyMs ?? '',
        created_at: new Date(r.createdAt).toISOString()
      };
    });

    csv = toCsv(mapped, [
      'answer_id',
      'session_id',
      'kind',
      'qualification',
      'subject_key',
      'subject_name',
      'question_id',
      'tags',
      'difficulty',
      'correct',
      'latency_ms',
      'created_at'
    ]);
  } else {
    // セッション集約（drill + mock）
    const drills = await prisma.drillSession.findMany({
      where: { userId: u.id, startedAt: { gte: from }, endedAt: { lte: to } },
      orderBy: { startedAt: 'asc' },
      select: {
        id: true,
        qualificationCode: true,
        subject: true,
        startedAt: true,
        endedAt: true,
        totalQuestions: true,
        correctCount: true
      },
      take: 50_000
    });

    const mocks = await prisma.mockSession.findMany({
      where: { userId: u.id, startedAt: { gte: from }, endedAt: { lte: to } },
      orderBy: { startedAt: 'asc' },
      select: {
        id: true,
        qualificationCode: true,
        startedAt: true,
        endedAt: true,
        durationSec: true,
        scoreOverall: true,
        perSubjectJson: true
      },
      take: 50_000
    });

    const dRows = drills.map(d => ({
      attempt_id: d.id,
      kind: 'drill',
      qualification: d.qualificationCode || '',
      started_at: d.startedAt ? new Date(d.startedAt).toISOString() : '',
      ended_at: d.endedAt ? new Date(d.endedAt).toISOString() : '',
      duration_sec:
        d.startedAt && d.endedAt ? Math.round((+d.endedAt - +d.startedAt) / 1000) : '',
      total_questions: d.totalQuestions ?? '',
      correct_count: d.correctCount ?? '',
      score_overall: '',
      per_subject_json: ''
    }));

    const mRows = mocks.map(m => ({
      attempt_id: m.id,
      kind: 'mock',
      qualification: m.qualificationCode || '',
      started_at: m.startedAt ? new Date(m.startedAt).toISOString() : '',
      ended_at: m.endedAt ? new Date(m.endedAt).toISOString() : '',
      duration_sec: m.durationSec ?? '',
      total_questions: '',
      correct_count: '',
      score_overall: m.scoreOverall ?? '',
      per_subject_json: m.perSubjectJson ? JSON.stringify(m.perSubjectJson) : ''
    }));

    csv = toCsv([...dRows, ...mRows], [
      'attempt_id',
      'kind',
      'qualification',
      'started_at',
      'ended_at',
      'duration_sec',
      'total_questions',
      'correct_count',
      'score_overall',
      'per_subject_json'
    ]);
  }

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`
    }
  });
}
