import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthedUser(req);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;

  // Check if preset exists and belongs to user
  const preset = await prisma.drillPreset.findUnique({
    where: { id },
  });

  if (!preset) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  if (preset.userId !== user.id) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  await prisma.drillPreset.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
