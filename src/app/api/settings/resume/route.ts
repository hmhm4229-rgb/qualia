import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { resumeSubscription, STRIPE_ENABLED } from '@/lib/stripe';
import { logEvent } from '@/lib/audit';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const sub = await prisma.subscription.findUnique({ where: { userId: u.id } });
  if (!sub) return NextResponse.json({ error: 'no_subscription' }, { status: 400 });

  let status = 'active';
  let currentPeriodEnd: Date | null = sub.currentPeriodEnd || null;

  if (STRIPE_ENABLED && sub.stripeSubscriptionId) {
    const r = await resumeSubscription(sub.stripeSubscriptionId);
    status = r.status || 'active';
    currentPeriodEnd = r.current_period_end ? new Date(r.current_period_end * 1000) : currentPeriodEnd;
  }

  await prisma.subscription.update({
    where: { userId: u.id },
    data: { status, currentPeriodEnd: currentPeriodEnd || undefined },
  });

  await logEvent(u.id, 'settings_resume', { stripe: STRIPE_ENABLED, status });

  return NextResponse.json({ ok: true, status, currentPeriodEnd });
}
