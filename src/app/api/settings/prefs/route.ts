import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

type PrefIn = {
  examDate?: string | null;
  targetQuestionsPerDay?: number;
  targetMinutesPerDay?: number;
  dailyNotifyHour?: number | null;
};

type PrefRec = {
  examDate?: string | Date | null;
  targetQuestionsPerDay?: number;
  targetMinutesPerDay?: number;
  dailyNotifyHour?: number | null;
  userId?: string;
};
const globalForPrefs = globalThis as unknown as { __prefsStore?: Map<string, PrefRec> };
function getStore() {
  if (!globalForPrefs.__prefsStore) globalForPrefs.__prefsStore = new Map();
  return globalForPrefs.__prefsStore!;
}

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ pref: null });
  try {
    const client = prisma as unknown as { userPref: { findUnique: (args: { where: { userId: string } }) => Promise<PrefRec | null> } };
    const pref = await client.userPref.findUnique({ where: { userId: u.id } });
    if (pref) return NextResponse.json({ pref });
  } catch {}
  const mem = getStore().get(u.id) || null;
  return NextResponse.json({ pref: mem });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as PrefIn;
  const examDateStr = body?.examDate ? String(body.examDate) : null;
  const examDate = examDateStr ? new Date(examDateStr + 'T00:00:00') : null;
  const tq = Math.max(5, Math.min(200, Number(body?.targetQuestionsPerDay ?? 20)));
  const tm = Math.max(5, Math.min(600, Number(body?.targetMinutesPerDay ?? 30)));
  const notifyHourRaw = body?.dailyNotifyHour;
  const dailyNotifyHour =
    notifyHourRaw === null || notifyHourRaw === undefined || Number.isNaN(Number(notifyHourRaw))
      ? null
      : Math.max(0, Math.min(23, Number(notifyHourRaw)));

  try {
    const client = prisma as unknown as { userPref: { upsert: (args: { where: { userId: string }; update: PrefRec; create: PrefRec & { userId: string } }) => Promise<PrefRec> } };
    const pref = await client.userPref.upsert({
      where: { userId: u.id },
      update: { examDate, targetQuestionsPerDay: tq, targetMinutesPerDay: tm, dailyNotifyHour },
      create: { userId: u.id, examDate, targetQuestionsPerDay: tq, targetMinutesPerDay: tm, dailyNotifyHour },
    });
    return NextResponse.json({ ok: true, pref });
  } catch {
    const pref = { userId: u.id, examDate, targetQuestionsPerDay: tq, targetMinutesPerDay: tm, dailyNotifyHour };
    getStore().set(u.id, pref);
    return NextResponse.json({ ok: true, pref });
  }
}
