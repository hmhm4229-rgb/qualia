import { prisma } from '@/lib/prisma';

export type PlanCode = 'free'|'light'|'pro';

export async function getUserPlan(userId: string): Promise<PlanCode> {
  // 有効サブスクがあれば plan_code、無ければ free
  const sub = await prisma.subscription.findFirst({
    where: { userId, status: 'active' },
    orderBy: { updatedAt: 'desc' },
    select: { planCode: true }
  });
  const code = (sub?.planCode || 'free') as PlanCode;
  return (code === 'light' || code === 'pro') ? code : 'free';
}

export function dailyLimit(plan: PlanCode): number|null {
  if (plan === 'pro') return null;      // 無制限
  if (plan === 'light') return 100;
  return 10; // free
}

export function jstRangeToday() {
  const now = new Date();
  const y = now.getUTCFullYear(), m = now.getUTCMonth(), d = now.getUTCDate();
  // 00:00 JST = 前日15:00 UTC
  const start = new Date(Date.UTC(y, m, d, 15, 0, 0));
  const end = new Date(Date.UTC(y, m, d+1, 14, 59, 59, 999));
  return { start, end };
}

export async function countAnswersToday(userId: string) {
  const { start, end } = jstRangeToday();
  return prisma.drillAnswer.count({
    where: { userId, createdAt: { gte: start, lte: end } }
  });
}

// Additional helper functions for feature gating
export function canUseCsv(plan: PlanCode): boolean {
  return plan !== 'free'; // light and pro can use CSV export
}

export function canUseSrs(plan: PlanCode): boolean {
  return true; // All plans can use SRS for now
}

export function dailyCap(plan: PlanCode): number | null {
  return dailyLimit(plan);
}

export function dailyQuestionLimit(plan: PlanCode): number {
  const limit = dailyLimit(plan);
  return limit === null ? 999999 : limit;
}
