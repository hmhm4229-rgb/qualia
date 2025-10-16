import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { ensureAdminByUserId } from '@/lib/rbac';

function median(arr: number[]) {
  if (!arr.length) return 0;
  const a = [...arr].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
}
function p95(arr: number[]) {
  if (!arr.length) return 0;
  const a = [...arr].sort((x, y) => x - y);
  const idx = Math.min(a.length - 1, Math.floor(a.length * 0.95) - 1);
  return a[idx];
}
function ymd(d: Date) {
  const y = d.getFullYear(),
    m = String(d.getMonth() + 1).padStart(2, '0'),
    dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await ensureAdminByUserId(u.id);

  const now = new Date();
  const since14 = new Date(now);
  since14.setDate(now.getDate() - 13);
  const since7 = new Date(now);
  since7.setDate(now.getDate() - 6);

  // TTFD（直近14日）
  const ttfdRows = await prisma.eventLog.findMany({
    where: { name: 'ttfd', createdAt: { gte: since14 } },
    select: { propertiesJson: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
    take: 5000,
  });
  const byDay = new Map<string, number[]>();
  for (const r of ttfdRows) {
    const props = typeof r.propertiesJson === 'string' ? JSON.parse(r.propertiesJson) : r.propertiesJson;
    const sec = Number(props?.seconds ?? 0);
    if (!Number.isFinite(sec)) continue;
    const k = ymd(new Date(r.createdAt));
    const arr = byDay.get(k) || [];
    arr.push(sec);
    byDay.set(k, arr);
  }
  const daily = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(since14);
    d.setDate(since14.getDate() + i);
    const k = ymd(d);
    const arr = byDay.get(k) || [];
    return { date: k, p50: median(arr), p95: p95(arr), count: arr.length };
  });
  const all = ttfdRows
    .map((r) => {
      const props = typeof r.propertiesJson === 'string' ? JSON.parse(r.propertiesJson) : r.propertiesJson;
      return Number(props?.seconds ?? 0);
    })
    .filter((n) => Number.isFinite(n));
  const overall = { p50: median(all), p95: p95(all), count: all.length };

  // CTA（直近7日）
  const ctaRows = await prisma.eventLog.findMany({
    where: { name: { startsWith: 'cta:' }, createdAt: { gte: since7 } },
    select: { name: true },
    take: 5000,
  });
  const ctaMap = new Map<string, number>();
  for (const r of ctaRows) ctaMap.set(r.name, (ctaMap.get(r.name) || 0) + 1);
  const cta = Array.from(ctaMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  return NextResponse.json({ ttfd: { daily, overall }, cta });
}
