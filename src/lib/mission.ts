import { prisma } from '@/lib/prisma';
import { getUserPlan, dailyQuestionLimit } from '@/lib/plan';
import { startOfTodayJST } from './jst';

type Reco = {
  targetQuestions: number;
  targetMinutes: number;
  reasons: string[];
  plan: 'free'|'light'|'pro';
  limit: number;
};

export async function recommendMission(userId: string): Promise<Reco> {
  const plan = await getUserPlan(userId);
  const limit = dailyQuestionLimit(plan);
  const today = startOfTodayJST();

  const since7 = new Date(today.getTime() - 7*24*60*60*1000);
  const answers = await prisma.drillAnswer.findMany({
    where: { userId, createdAt: { gte: since7 } },
    orderBy: { createdAt: 'desc' },
    select: { isCorrect: true, latencyMs: true }
  });
  const attempts = await prisma.attempt.findMany({
    where: { userId, startedAt: { gte: since7 } },
    orderBy: { startedAt: 'desc' },
    select: { startedAt: true, endedAt: true, kind: true }
  });

  const n = answers.length || 1;
  const correct = answers.filter(a=>a.isCorrect).length;
  const acc = correct / n;
  const avgLatency = Math.max(15_000, Math.min(90_000,
    Math.round((answers.reduce((s,a)=>s+(a.latencyMs ?? 30_000), 0) / n) || 30_000)
  ));

  const days = new Set(attempts.map(a => new Date(a.startedAt!).toISOString().slice(0,10)));
  const streak = days.size;

  let targetQ = plan === 'free' ? 10 : 20;
  const reasons: string[] = [];

  if (acc < 0.5) { targetQ = Math.max(10, Math.round(targetQ * 0.8)); reasons.push('Accuracy below 50% - reducing target'); }
  if (acc >= 0.7) { targetQ = Math.min(60, Math.round(targetQ * 1.2)); reasons.push('Accuracy above 70% - increasing target'); }

  if (streak >= 5 && acc >= 0.6) { targetQ = Math.min(70, targetQ + 5); reasons.push('5+ day streak - adding 5 questions'); }

  if (Number.isFinite(limit)) targetQ = Math.min(targetQ, limit as number);

  const qSec = Math.round(avgLatency / 1000 * 0.85);
  let targetMin = Math.max(5, Math.round((targetQ * qSec) / 60));
  targetMin = Math.min(targetMin, 60);

  if (plan === 'free') reasons.push('Free plan: 10 questions per day limit');
  if (reasons.length === 0) reasons.push('Based on recent learning activity');

  return { targetQuestions: targetQ, targetMinutes: targetMin, reasons, plan, limit: Number.isFinite(limit) ? (limit as number) : 9999 };
}
