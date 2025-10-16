import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { shuffleInPlace } from '@/lib/array';
import { rateLimit, rateHeaders } from '@/lib/rate-limit';

export async function GET(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0] || '0.0.0.0';
  const key = `rl:q:${ip}`;
  const rr = rateLimit(key, 300, 60); // 1分300回まで（十分高い）
  if (!rr.ok) {
    const res = NextResponse.json({ error: 'rate_limited' }, { status: 429 });
    rateHeaders(res, rr);
    return res;
  }

  const u = await getAuthedUser(req).catch(() => null);
  const url = new URL(req.url);

  const qualification = url.searchParams.get('qualification') || 'otsu4';
  const subject = url.searchParams.get('subject') || 'law';
  const includeTags = (url.searchParams.get('tags') || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  const excludeTags = (url.searchParams.get('excludeTags') || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  const wrongOnly = url.searchParams.get('wrongOnly') === '1';
  const preferWrong = url.searchParams.get('preferWrong') === '1';
  const wrongFirst = url.searchParams.get('wrongFirst') === '1';
  const periodDays = Math.max(0, Number(url.searchParams.get('periodDays') || '0')); // 0=無制限
  const limit = Math.max(1, Math.min(100, Number(url.searchParams.get('limit') || '20')));
  const excludeCsv = url.searchParams.get('exclude') || '';
  const exclude = new Set((excludeCsv ? excludeCsv.split(',') : []).filter(Boolean));

  // ベース条件（科目・タグ）
  const baseWhere: Record<string, unknown> = {
    examSlug: qualification,
    subjectCode: subject,
    isActive: true,
    status: 'active'  // Changed from 'approved' to 'active' to match DB data
  };

  // tagsフィールドはカンマ区切り文字列なので、containsで部分一致検索
  // includeTagsがあれば、その中の1つ以上を含む問題
  // excludeTagsがあれば、それらを含まない問題
  // ※完璧なタグフィルタにはDB構造の変更が必要だが、最小実装として部分一致で対応

  // 誤答候補（ユーザー必須）
  let wrongIds: string[] = [];
  // wrongFirstで使う詳細履歴
  let recentAnswers: Array<{ questionId: string; isCorrect: boolean; createdAt: Date }> = [];

  if ((wrongOnly || preferWrong || wrongFirst) && u) {
    const since = periodDays > 0 ? new Date(Date.now() - periodDays * 86400000) : null;
    const wrong = await prisma.drillAnswer.findMany({
      where: {
        userId: u.id,
        ...(wrongFirst ? {} : { isCorrect: false }), // wrongFirstは全履歴が必要
        ...(since ? { createdAt: { gte: since } } : {})
      },
      orderBy: { createdAt: 'desc' },
      take: 1000,
      select: { questionId: true, isCorrect: true, createdAt: true }
    });

    if (wrongFirst) {
      recentAnswers = wrong;
    }
    wrongIds = Array.from(new Set(wrong.filter(x => !x.isCorrect).map(x => x.questionId)));
  }

  // 取得ロジック：
  // wrongOnly: 誤答セット ∩ baseWhere のみ
  // preferWrong: まず誤答を優先取得→残りを補完
  // デフォ：baseWhere から普通に取得
  async function fetchByIds(ids: string[], take: number) {
    if (!ids.length || take <= 0) return [];
    return prisma.question.findMany({
      where: { ...baseWhere, id: { in: ids } },
      include: { choices: { orderBy: { label: 'asc' } } },
      take
    });
  }

  async function fetchBase(take: number, excludeIds: string[] = []) {
    return prisma.question.findMany({
      where: {
        ...baseWhere,
        ...(excludeIds.length ? { id: { notIn: excludeIds } } : {})
      },
      include: { choices: { orderBy: { label: 'asc' } } },
      take
    });
  }

  let items: Array<{
    id: string;
    slug: string;
    stem: string;
    explanation: string | null;
    tags: string;
    choices: Array<{ id: string; label: string; text: string }>;
  }> = [];

  if (wrongOnly) {
    const wrongFirstSet = await fetchByIds(wrongIds, limit);
    items = shuffleInPlace(wrongFirstSet);
  } else if (preferWrong) {
    const first = await fetchByIds(wrongIds, limit);
    const restNeed = Math.max(0, limit - first.length);
    const rest = restNeed ? await fetchBase(restNeed, first.map(x => x.id)) : [];
    items = shuffleInPlace(first).concat(shuffleInPlace(rest));
  } else if (wrongFirst && u) {
    // wrongFirst: 直近誤答 → 未出題 → 正解済み の順で優先
    const candidateSize = Math.max(limit * 6, 120);
    const candidates = await fetchBase(candidateSize);

    // スコアリング用のマップを構築
    const firstSeenIndex = new Map<string, number>();
    const lastCorrectIndex = new Map<string, number>();
    const lastWrongIndex = new Map<string, number>();

    recentAnswers.forEach((a, idx) => {
      if (!firstSeenIndex.has(a.questionId)) firstSeenIndex.set(a.questionId, idx);
      if (a.isCorrect) {
        if (!lastCorrectIndex.has(a.questionId)) lastCorrectIndex.set(a.questionId, idx);
      } else {
        if (!lastWrongIndex.has(a.questionId)) lastWrongIndex.set(a.questionId, idx);
      }
    });

    // スコアリング関数（大きいほど優先）
    function score(qid: string): number {
      if (exclude.has(qid)) return -1e9;

      const WRONG_BASE = 1_000_000;
      const UNSEEN_BASE = 500_000;
      const CORRECT_BASE = 0;

      if (lastWrongIndex.has(qid)) {
        const idx = lastWrongIndex.get(qid)!;
        return WRONG_BASE - idx;
      }
      if (!firstSeenIndex.has(qid)) {
        return UNSEEN_BASE;
      }
      const cidx = lastCorrectIndex.get(qid) ?? 10_000;
      return CORRECT_BASE - cidx;
    }

    // 並び替え
    const seen = new Set<string>();
    items = candidates
      .filter(r => !exclude.has(r.id))
      .sort((a, b) => {
        const sa = score(a.id);
        const sb = score(b.id);
        if (sb !== sa) return sb - sa;
        return 0;
      })
      .filter(r => (seen.has(r.id) ? false : (seen.add(r.id), true)))
      .slice(0, limit);
  } else {
    items = await fetchBase(limit);
    items = shuffleInPlace(items);
  }

  // タグフィルタを適用（カンマ区切り文字列として）
  if (includeTags.length || excludeTags.length) {
    items = items.filter(item => {
      const tagList = item.tags ? item.tags.split(',').map(t => t.trim()) : [];
      if (includeTags.length && !includeTags.some(t => tagList.includes(t))) return false;
      if (excludeTags.length && excludeTags.some(t => tagList.includes(t))) return false;
      return true;
    });
  }

  // limitまでトリム（フィルタ後）
  items = items.slice(0, limit);

  const res = NextResponse.json({
    items,
    filters: { qualification, subject, includeTags, excludeTags, wrongOnly, preferWrong, wrongFirst, periodDays, limit },
    ...(wrongFirst ? { wrongFirst: true, excludeCount: exclude.size } : {})
  });
  rateHeaders(res, rr);
  return res;
}
