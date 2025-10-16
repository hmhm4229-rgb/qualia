import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { daysLeftJST } from '@/lib/jst';
import { countTodayAnswers } from '@/lib/usage';
import { dailyCap } from '@/lib/plan';

type SubscriptionRecord = {
  planCode: string;
  status: string;
  currentPeriodEnd: Date | null;
};

type SubscriptionDelegate = {
  findUnique(args: unknown): Promise<SubscriptionRecord | null>;
};

export async function GET(req: Request) {
  const user = await getAuthedUser(req).catch(() => null);
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const db = prisma as unknown as { subscription: SubscriptionDelegate };
  const subscription = await db.subscription
    .findUnique({ where: { userId: user.id } })
    .catch(() => null);

  // Fetch user with pref for onboarding data
  const userWithPref = await prisma.user.findUnique({
    where: { id: user.id },
    select: { pref: true, role: true }
  });

  const answersToday = await countTodayAnswers(user.id).catch(()=>0);
  const daysLeft = daysLeftJST(userWithPref?.pref?.examDate);

  const planCode = subscription?.planCode || 'free';
  const subStatus = subscription?.status || 'inactive';
  const currentPeriodEnd = subscription?.currentPeriodEnd ?? null;
  const role = userWithPref?.role || 'user';

  const cap = dailyCap(planCode as 'free' | 'light' | 'pro');
  const remaining = cap !== null && isFinite(cap) ? Math.max(0, cap - answersToday) : null;

  // 連続日数（streak）の計算
  const mp = await prisma.missionProgress.findMany({
    where: { userId: user.id },
    select: { date: true, completedQuestions: true, minutes: true },
    orderBy: { date: 'desc' },
    take: 120
  });
  let streakDays = 0;
  const todayStr = new Date().toISOString().slice(0,10);
  const cursor = new Date(todayStr+'T00:00:00Z');
  for (;;) {
    const key = cursor.toISOString().slice(0,10);
    const row = mp.find(x => x.date.toISOString().slice(0,10) === key && ((x.completedQuestions ?? 0) > 0 || (x.minutes ?? 0) > 0));
    if (row) { streakDays++; cursor.setUTCDate(cursor.getUTCDate()-1); continue; }
    // 今日が未活動で0、昨日以降も同様なら打ち切り
    break;
  }

  return NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name ?? null },
    role,
    subscription: subscription
      ? {
          planCode: subscription.planCode,
          status: subscription.status,
          currentPeriodEnd: subscription.currentPeriodEnd,
        }
      : null,
    planCode,
    subStatus,
    currentPeriodEnd,
    examDate: userWithPref?.pref?.examDate ?? null,
    dailyTargetMinutes: userWithPref?.pref?.targetMinutesPerDay ?? 30,
    answersToday,
    dailyCap: cap !== null && isFinite(cap) ? cap : null,
    remaining,
    daysLeft,
    streakDays
  });
}
