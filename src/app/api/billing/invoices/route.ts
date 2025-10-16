import { NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/authn';
import { prisma } from '@/lib/prisma';

function hasStripe() {
  return !!process.env.STRIPE_SECRET_KEY;
}

function stripe() {
  if (!hasStripe()) throw new Error('Stripe key missing');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Stripe = require('stripe');
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });
}

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({ error:'unauthorized' }, { status:401 });

  if (!hasStripe()) return NextResponse.json({ items: [] });

  const last = await prisma.subscription.findFirst({
    where: { userId: u.id },
    orderBy: { createdAt: 'desc' },
    select: { stripeCustomerId: true }
  });
  if (!last?.stripeCustomerId) return NextResponse.json({ items: [] });

  const s = stripe();
  const list = await s.invoices.list({ customer: last.stripeCustomerId, limit: 24 });

  const ZERO_DEC = new Set(['jpy','krw','vnd']);
  const toAmount = (amt: number, currency: string) => {
    return ZERO_DEC.has(currency.toLowerCase()) ? amt : Math.round(amt) / 100;
  };

  const items = list.data.map((inv: {
    id: string;
    number: string | null;
    status: string;
    currency: string;
    total: number;
    created: number;
    hosted_invoice_url: string | null;
    invoice_pdf: string | null;
    lines?: { data?: Array<{ period?: { start?: number; end?: number } }> };
  }) => ({
    id: inv.id,
    number: inv.number || '',
    status: inv.status,
    currency: inv.currency.toUpperCase(),
    total: toAmount(inv.total ?? 0, inv.currency),
    createdIso: inv.created ? new Date(inv.created*1000).toISOString() : null,
    hostedInvoiceUrl: inv.hosted_invoice_url || null,
    invoicePdf: inv.invoice_pdf || null,
    periodStart: inv.lines?.data?.[0]?.period?.start ? new Date(inv.lines.data[0].period.start*1000).toISOString() : null,
    periodEnd: inv.lines?.data?.[0]?.period?.end ? new Date(inv.lines.data[0].period.end*1000).toISOString() : null
  }));

  return NextResponse.json({ items });
}
