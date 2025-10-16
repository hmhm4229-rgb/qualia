import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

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
    return NextResponse.json({ plan: 'free', status: 'none' });
  }

  const db = prisma as unknown as { subscription: SubscriptionDelegate };
  const subscription = await db.subscription
    .findUnique({ where: { userId: user.id } })
    .catch(() => null);

  if (!subscription) {
    return NextResponse.json({ plan: 'free', status: 'none' });
  }

  return NextResponse.json({
    plan: subscription.planCode,
    status: subscription.status,
    currentPeriodEnd: subscription.currentPeriodEnd,
  });
}
