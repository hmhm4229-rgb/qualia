import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { todayAt, isWithinWindow } from '@/lib/time';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const force = url.searchParams.get('force') === '1';

  const now = new Date();

  // E2E/ローカル検証用：force の場合、ログインユーザのみ処理
  let onlyUserId: string | null = null;
  if (force) {
    const u = await getAuthedUser(req).catch(()=>null);
    if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });
    onlyUserId = u.id;
  }

  const prefs = await prisma.notificationPreference.findMany({
    where: { enabled: true, ...(onlyUserId ? { userId: onlyUserId } : {}) },
    take: 10000
  });

  let created = 0;
  for (const p of prefs) {
    const target = todayAt(p.timezone, p.remindAt);
    if (!force && !isWithinWindow(target, now, 5)) continue;

    // 当日すでに送っていればスキップ
    const startOfDay = todayAt(p.timezone, '00:00');
    const already = await prisma.notification.findFirst({
      where: {
        userId: p.userId, type: 'daily_reminder',
        scheduledAt: { gte: startOfDay }
      },
      orderBy: { scheduledAt: 'desc' }
    });
    if (already) continue;

    await prisma.notification.create({
      data: {
        userId: p.userId,
        type: 'daily_reminder',
        title: '今日のミッションを開始しましょう',
        body: '弱点ドリルかフラッシュカードから1問でOK！',
        scheduledAt: target,
        sentAt: now // 最小実装：即時送信扱い（メール/Pushは将来拡張）
      }
    });
    created++;
  }

  return NextResponse.json({ ok:true, created, processed: prefs.length, force });
}
