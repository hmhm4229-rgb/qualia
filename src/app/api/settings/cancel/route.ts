import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { cancelSubscription, STRIPE_ENABLED } from '@/lib/stripe';
import { logEvent } from '@/lib/audit';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const sub = await prisma.subscription.findUnique({ where: { userId: u.id } });
  if (!sub) return NextResponse.json({ error: 'no_subscription' }, { status: 400 });

  // Stripeあり→今期末キャンセル、なければ即Free化
  let status = 'canceled';
  let currentPeriodEnd: Date | null = null;

  if (STRIPE_ENABLED && sub.stripeSubscriptionId) {
    const r = await cancelSubscription(sub.stripeSubscriptionId);
    status = r.status || 'canceled';
    currentPeriodEnd = r.current_period_end ? new Date(r.current_period_end * 1000) : null;
  } else {
    // スタブ：即時 Free
    await prisma.subscription.update({ where: { userId: u.id }, data: { planCode: 'free' } });
  }

  await prisma.subscription.update({
    where: { userId: u.id },
    data: { status, currentPeriodEnd: currentPeriodEnd || undefined },
  });

  await logEvent(u.id, 'settings_cancel', { stripe: STRIPE_ENABLED, status });

  return NextResponse.json({ ok: true, status, currentPeriodEnd });
}
