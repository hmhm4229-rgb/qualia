import { prisma } from '@/lib/prisma';
import { STRIPE_ENABLED, verifyAndParseEvent } from '@/lib/stripe';
import { NextResponse } from 'next/server';
import type Stripe from 'stripe';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get('stripe-signature') || undefined;

  let parsed;
  try {
    parsed = await verifyAndParseEvent(raw, signature);
  } catch {
    return new NextResponse('Bad signature', { status: 400 });
  }

  if (!STRIPE_ENABLED || parsed.type === 'stub') {
    return new NextResponse('ok', { status: 200 });
  }

  const { type, data } = parsed;

  if (type === 'checkout.session.completed') {
    const session = data as Stripe.Checkout.Session;
    const userId =
      typeof session.client_reference_id === 'string'
        ? session.client_reference_id
        : undefined;
    if (userId) {
      const status = session.status ?? 'complete';
      const customerId =
        typeof session.customer === 'string'
          ? session.customer
          : session.customer?.id;
      const subscriptionId =
        typeof session.subscription === 'string'
          ? session.subscription
          : session.subscription?.id;

      await prisma.subscription.upsert({
        where: { userId },
        update: {
          status,
          stripeCustomerId: customerId || undefined,
          stripeSubscriptionId: subscriptionId || undefined,
        },
        create: {
          userId,
          planCode: 'light',
          status,
          stripeCustomerId: customerId || undefined,
          stripeSubscriptionId: subscriptionId || undefined,
        },
      });
    }
  }

  if (type === 'customer.subscription.updated' || type === 'customer.subscription.deleted') {
    const subscription = data as Stripe.Subscription;
    const stripeSubscriptionId = subscription.id;
    const status = subscription.status;
    const currentPeriodEnd = subscription.current_period_end
      ? new Date(subscription.current_period_end * 1000)
      : null;

    await prisma.subscription.updateMany({
      where: { stripeSubscriptionId },
      data: {
        status,
        currentPeriodEnd: currentPeriodEnd ?? undefined,
      },
    });
  }

  return new NextResponse('ok', { status: 200 });
}
