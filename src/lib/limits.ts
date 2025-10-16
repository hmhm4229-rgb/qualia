import { getUserPlan, dailyLimit, countAnswersToday } from '@/lib/plan';

export async function enforceAnswerLimitOrThrow(userId: string) {
  const plan = await getUserPlan(userId);
  const limit = dailyLimit(plan);
  if (limit == null) return { plan, limit, used: 0, ok: true as const };
  const used = await countAnswersToday(userId);
  if (used >= limit) {
    const err: Error & { status?: number; payload?: unknown } = new Error('limit_reached');
    err.status = 402;
    err.payload = { plan, limit, used, message: `本日は${limit}問までです。アップグレードで上限解除できます。` };
    throw err;
  }
  return { plan, limit, used, ok: true as const };
}
