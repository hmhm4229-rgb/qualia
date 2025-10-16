import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { createCheckoutSession } from '@/lib/stripe';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status: 401 });
  const body = await req.json().catch(()=> ({}));
  const planCode = (body?.planCode || '').toLowerCase();
  if (!['light','pro'].includes(planCode)) return NextResponse.json({ error:'invalid_plan' }, { status:400 });

  // If no Stripe key, return dummy checkout URL
  if (!process.env.STRIPE_SECRET_KEY) {
    const url = `/settings?checkout=todo&plan=${planCode}`;
    return NextResponse.json({ checkoutUrl: url, url });
  }

  const user = await prisma.user.findUnique({ where:{ id:u.id }, select:{ email:true } });
  const origin = new URL(req.url).origin;
  const { url } = await createCheckoutSession({
    email: user?.email || '',
    userId: u.id,
    planCode: planCode as 'light'|'pro',
    successUrl: origin + '/billing/success',
    cancelUrl: origin + '/pricing'
  });

  // ユーザーに Subscription レコードが無ければ仮作成
  await prisma.subscription.upsert({
    where:{ userId: u.id },
    update:{ planCode },
    create:{ userId: u.id, planCode, status: 'pending' }
  });

  return NextResponse.json({ checkoutUrl: url, url });
}
