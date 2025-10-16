import crypto from 'node:crypto';

export function normalizeText(s: string) {
  return (s || '')
    .toLowerCase()
    .replace(/[-!-:A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function checksum(s: string) {
  return crypto.createHash('sha256').update(normalizeText(s)).digest('hex');
}

function shingles(s: string, k = 3) {
  const t = normalizeText(s).replace(/ /g, '');
  const out = new Set<string>();
  for (let i=0; i<=Math.max(0, t.length - k); i++) out.add(t.slice(i, i+k));
  return out;
}

export function jaccard(a: string, b: string, k = 3) {
  const A = shingles(a, k), B = shingles(b, k);
  if (!A.size && !B.size) return 1;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}
