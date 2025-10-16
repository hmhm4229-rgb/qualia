import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const name = String(body?.name || '').slice(0, 80);
  const properties =
    body?.properties && typeof body.properties === 'object' ? body.properties : {};
  if (!name) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  // 簡易バリデーション（TTFDはsecondsを数値で）
  if (name === 'ttfd' && typeof properties.seconds !== 'number') {
    return NextResponse.json({ error: 'bad_ttfd' }, { status: 400 });
  }

  await prisma.eventLog.create({
    data: { userId: u.id, name, propertiesJson: JSON.stringify(properties) },
  });

  return NextResponse.json({ ok: true });
}
