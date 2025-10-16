import { prisma } from '@/lib/prisma';
import { startOfDayJST, endOfDayJST, nowJST } from '@/lib/jst';

export type Plan = 'free' | 'light' | 'pro';
const num = (v: unknown, d: number) => (Number.isFinite(Number(v)) ? Number(v) : d);

export async function getUserPlanAndCap(userId: string): Promise<{ plan: Plan; cap: number | null }> {
  const sub = await prisma.subscription.findFirst({ where: { userId } });
  const active = sub && sub.status === 'active' ? (sub.planCode as Plan) : 'free';
  if (active === 'pro') return { plan: 'pro', cap: null }; // 無制限
  if (active === 'light') return { plan: 'light', cap: num(process.env.LIGHT_DAILY_LIMIT, 100) };
  return { plan: 'free', cap: num(process.env.FREE_DAILY_LIMIT, 10) };
}

export async function countTodayAnswers(userId: string): Promise<number> {
  const gte = startOfDayJST(nowJST());
  const lte = endOfDayJST(nowJST());
  const [drill, mock] = await Promise.all([
    prisma.drillAnswer.count({ where: { userId, createdAt: { gte, lte } } }),
    prisma.mockAnswer?.count
      ? prisma.mockAnswer.count({ where: { userId, createdAt: { gte, lte } } })
      : Promise.resolve(0),
  ]);
  return drill + mock;
}

export async function checkDailyCap(userId: string) {
  const { plan, cap } = await getUserPlanAndCap(userId);
  if (cap == null) return { ok: true, plan, cap: null, count: await countTodayAnswers(userId), remaining: null };
  const count = await countTodayAnswers(userId);
  const remaining = Math.max(0, cap - count);
  if (remaining <= 0) {
    return { ok: false, plan, cap, count, remaining: 0 };
  }
  return { ok: true, plan, cap, count, remaining };
}
