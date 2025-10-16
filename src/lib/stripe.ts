import type Stripe from 'stripe';

const STRIPE_SK = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_PRICE_LIGHT = process.env.STRIPE_PRICE_LIGHT || '';
const STRIPE_PRICE_PRO = process.env.STRIPE_PRICE_PRO || '';
export const STRIPE_ENABLED = !!STRIPE_SK;

type CreateCheckoutArgs = {
  email: string;
  userId: string;
  planCode: 'light' | 'pro';
  successUrl: string;
  cancelUrl: string;
};

type VerifyEventResult =
  | { type: 'stub'; data: Record<string, never> }
  | { type: string; data: Stripe.Event.Data.Object };

export async function createCheckoutSession(
  args: CreateCheckoutArgs,
): Promise<{ url: string }> {
  const priceId = args.planCode === 'light' ? STRIPE_PRICE_LIGHT : STRIPE_PRICE_PRO;
  if (!STRIPE_ENABLED || !priceId) {
    return { url: `https://example.com/checkout-stub?plan=${args.planCode}` };
  }
  const { default: StripeClient } = await import('stripe');
  const stripe = new StripeClient(STRIPE_SK);

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: args.email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${args.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: args.cancelUrl,
    client_reference_id: args.userId,
    allow_promotion_codes: true,
  });
  return { url: session.url ?? '' };
}

export async function verifyAndParseEvent(
  rawBody: string,
  sig: string | undefined,
): Promise<VerifyEventResult> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
  if (!STRIPE_ENABLED || !secret) return { type: 'stub', data: {} };

  const { default: StripeClient } = await import('stripe');
  const stripe = new StripeClient(STRIPE_SK);
  try {
    const evt = stripe.webhooks.constructEvent(rawBody, sig || '', secret);
    return { type: evt.type, data: evt.data.object };
  } catch {
    throw new Error('stripe_signature_verification_failed');
  }
}

export async function cancelSubscription(stripeSubscriptionId: string) {
  if (!STRIPE_ENABLED || !stripeSubscriptionId) return { status: 'canceled', current_period_end: null };
  const { default: StripeClient } = await import('stripe');
  const stripe = new StripeClient(STRIPE_SK, { apiVersion: '2024-09-30.acacia' as unknown as Stripe.LatestApiVersion });
  const sub = await stripe.subscriptions.update(stripeSubscriptionId, { cancel_at_period_end: true });
  return { status: sub.status, current_period_end: sub.current_period_end || null };
}

export async function resumeSubscription(stripeSubscriptionId: string) {
  if (!STRIPE_ENABLED || !stripeSubscriptionId) return { status: 'active', current_period_end: null };
  const { default: StripeClient } = await import('stripe');
  const stripe = new StripeClient(STRIPE_SK, { apiVersion: '2024-09-30.acacia' as unknown as Stripe.LatestApiVersion });
  const sub = await stripe.subscriptions.update(stripeSubscriptionId, { cancel_at_period_end: false });
  return { status: sub.status, current_period_end: sub.current_period_end || null };
}
