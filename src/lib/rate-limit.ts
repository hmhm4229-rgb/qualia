type Bucket = { tokens: number; resetAt: number };
const store = new Map<string, Bucket>();

export type RateResult = { ok: boolean; remaining: number; limit: number; resetSec: number };

export function rateLimit(key: string, limit = 120, windowSec = 60): RateResult {
  const now = Date.now();
  const b = store.get(key);
  if (!b || b.resetAt <= now) {
    const resetAt = now + windowSec * 1000;
    const bucket = { tokens: limit - 1, resetAt };
    store.set(key, bucket);
    return { ok: true, remaining: bucket.tokens, limit, resetSec: Math.ceil((resetAt - now) / 1000) };
  }
  if (b.tokens <= 0) {
    return { ok: false, remaining: 0, limit, resetSec: Math.ceil((b.resetAt - now) / 1000) };
  }
  b.tokens -= 1;
  return { ok: true, remaining: b.tokens, limit, resetSec: Math.ceil((b.resetAt - now) / 1000) };
}

export function rateHeaders(res: Response, rr: RateResult) {
  res.headers.set('X-RateLimit-Limit', String(rr.limit));
  res.headers.set('X-RateLimit-Remaining', String(rr.remaining));
  res.headers.set('Retry-After', String(rr.resetSec));
}
