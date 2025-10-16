import { NextResponse } from 'next/server';
import { rateLimit, rateHeaders } from '@/lib/rate-limit';

export async function GET(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0] || '0.0.0.0';
  const rr = rateLimit(`rl:test:${ip}`, 5, 10); // 10秒で5回
  if (!rr.ok) {
    const res = NextResponse.json({ error: 'rate_limited' }, { status: 429 });
    rateHeaders(res, rr);
    return res;
  }
  const res = NextResponse.json({ ok: true, remaining: rr.remaining });
  rateHeaders(res, rr);
  return res;
}
