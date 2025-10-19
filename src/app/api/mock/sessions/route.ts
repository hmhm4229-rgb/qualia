import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { shuffleInPlace, pickN } from '@/lib/rand';
import { getQualificationCodeSync } from '@/lib/qualificationContext';

// 乙4試験の標準的な出題配分に基づく（合計35問）
const QUOTA = { law: 15, physchem: 10, property_fire: 10 };
const DURATION = 2700;

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const qualificationCode = getQualificationCodeSync(req);

  // 各科目から必要数を抽出（新しい順→シャッフル→pick）
  async function choose(subjectKey: 'law' | 'physchem' | 'property_fire', n: number) {
    const rows = await prisma.question.findMany({
      where: {
        examSlug: qualificationCode,
        subject: {
          key: subjectKey
        },
        isActive: true,
        status: 'active'
      },
      select: { id: true },
      orderBy: { updatedAt: 'desc' },
      take: Math.max(n * 5, 60) // 少し多め取ってシャッフル
    });
    return pickN(shuffleInPlace(rows.map(r => r.id)), n);
  }

  const ids = [
    ...(await choose('law', QUOTA.law)),
    ...(await choose('physchem', QUOTA.physchem)),
    ...(await choose('property_fire', QUOTA.property_fire)),
  ];

  // 最終シャッフル
  shuffleInPlace(ids);

  const s = await prisma.mockSession.create({
    data: {
      userId: u.id,
      qualificationCode,
      questionIds: JSON.stringify(ids),
      durationSec: DURATION
    }
  });

  return NextResponse.json({ sessionId: s.id, config: { ...QUOTA, durationSec: DURATION }, total: ids.length });
}
