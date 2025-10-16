import { NextResponse } from 'next/server';

type CheckResult = {
  name: string;
  ok: boolean;
  error?: string;
};

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const abs = (path: string) => origin + path;
  const results: CheckResult[] = [];

  async function push(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      results.push({ name, ok: true });
    } catch (err) {
      results.push({ name, ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  }

  await push('resultPageWeaknessCta', async () => {
    const r = await fetch(abs('/result?law=35&physchem=62&property_fire=70'));
    if (!r.ok) throw new Error(`status ${r.status}`);
    const html = await r.text();
    const hasFlag = html.includes('data-subject="law"') && html.includes('data-flagged="true"');
    const hasCta = html.includes('href="/drill?subject=law"');
    if (!(hasFlag && hasCta)) throw new Error('weakness CTA missing');
  });

  await push('stripeCheckoutEndpoint', async () => {
    const r = await fetch(abs('/api/stripe/checkout'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planCode: 'pro' }),
    });
    if (!r.ok) throw new Error(`status ${r.status}`);
    const j = await r.json();
    if (!j.redirectUrl) throw new Error('no redirectUrl');
  });

  const allOk = results.every(r => r.ok);
  return NextResponse.json({ ok: allOk, timestamp: Date.now(), results });
}
