import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ items: [] });
  const rows = await prisma.notification.findMany({
    where: { userId: u.id, type: 'daily_mission_email' },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  const items = rows.map((r) => {
    let payload: { subject?: string; mode?: string } = {};
    try {
      const parsed = r.payloadJson ? JSON.parse(r.payloadJson) : {};
      if (parsed && typeof parsed === 'object') {
        const record = parsed as Record<string, unknown>;
        payload = {
          subject: typeof record.subject === 'string' ? record.subject : undefined,
          mode: typeof record.mode === 'string' ? record.mode : undefined,
        };
      }
    } catch {
      // ignore parse errors
    }
    const subject = payload.subject || '';
    const mode = payload.mode || 'sim';
    return {
      id: r.id,
      createdAt: r.createdAt,
      sentAt: r.sentAt,
      subject,
      mode,
    };
  });
  return NextResponse.json({ items });
}
