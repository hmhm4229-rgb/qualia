import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { sendEmail } from '@/lib/mailer';
import { nowJST, todayRangeJST, jstHour, daysLeftJST, ymdJST } from '@/lib/jst';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const url = new URL(req.url);
  const force = url.searchParams.get('force') === '1';
  const simulate = req.headers.get('x-simulate') === '1';

  const me = await getAuthedUser(req).catch(() => null);
  const onlyMe = url.searchParams.get('onlyMe') === '1' && !!me;

  const hour = jstHour(nowJST());
  const { start, end } = todayRangeJST();
  const todayKey = ymdJST();

  const users = onlyMe
    ? [{ id: me!.id, email: me!.email! }]
    : await prisma.user.findMany({ select: { id: true, email: true } });

  let sent = 0;
  let skipped = 0;
  for (const u of users) {
    const pref = await prisma.userPref.findUnique({ where: { userId: u.id } });
    if (!pref || pref.dailyNotifyHour == null) {
      skipped++;
      continue;
    }
    if (!force && pref.dailyNotifyHour !== hour) {
      skipped++;
      continue;
    }

    const dup = await prisma.notification.findFirst({
      where: {
        userId: u.id,
        type: 'daily_mission_email',
        createdAt: { gte: start, lte: end },
      },
    });
    if (dup && !force) {
      skipped++;
      continue;
    }

    const answers = await prisma.drillAnswer.findMany({
      where: { userId: u.id, createdAt: { gte: start, lte: end } },
      select: { latencyMs: true, isCorrect: true },
    });
    const completed = answers.length;
    const minutes = Math.round(
      answers.reduce((acc, row) => acc + (row.latencyMs || 0), 0) / 1000 / 60,
    );
    const tq = pref.targetQuestionsPerDay ?? 20;
    const tm = pref.targetMinutesPerDay ?? 30;
    const leftQ = Math.max(0, tq - completed);
    const leftM = Math.max(0, tm - minutes);
    const dLeft = daysLeftJST(pref.examDate ?? null);

    const subject = `【QUALIA】今日のミッション（${todayKey}）${
      dLeft != null ? `｜試験まであと${dLeft}日` : ''
    }`;
    const html = `
      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,'Noto Sans JP',sans-serif;line-height:1.6">
        <h2>今日のミッション</h2>
        <ul>
          <li>問題数: <b>${completed}/${tq}</b>（残り <b>${leftQ}</b>）</li>
          <li>学習時間: <b>${minutes}/${tm}分</b>（残り <b>${leftM}分</b>）</li>
          ${dLeft != null ? `<li>試験日まで: <b>あと${dLeft}日</b></li>` : ''}
        </ul>
        <p><a href="${new URL('/drill', url).toString()}">▶ ドリルを再開する</a></p>
        <hr />
        <small>このメールは毎日${pref.dailyNotifyHour}:00（JST）に送信されます（設定で変更/停止可）。</small>
      </div>`.trim();

    const sendRes = simulate
      ? { ok: true, mode: 'simulated' as const }
      : await sendEmail({ to: u.email!, subject, html });

    await prisma.notification.create({
      data: {
        userId: u.id,
        type: 'daily_mission_email',
        channel: 'email',
        scheduledAt: start,
        sentAt: sendRes.ok ? new Date() : null,
        payloadJson: JSON.stringify({
          subject,
          html,
          completed,
          minutes,
          target: { tq, tm },
          daysLeft: dLeft,
          mode: sendRes.mode,
        }),
      },
    });

    if (sendRes.ok) sent++;
    else skipped++;
  }

  return NextResponse.json({
    ok: true,
    hour,
    sent,
    skipped,
    onlyMe: !!onlyMe,
    force,
    simulate,
  });
}
