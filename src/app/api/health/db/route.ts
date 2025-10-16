import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    try {
      const [row] = await prisma.$queryRaw<{ now: Date }[]>`SELECT NOW() as now`;
      return NextResponse.json({ ok: true, now: row?.now ?? null });
    } catch {
      const [row] = await prisma.$queryRaw<{ now: string }[]>`SELECT CURRENT_TIMESTAMP as now`;
      return NextResponse.json({ ok: true, now: row?.now ?? null });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

