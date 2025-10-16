import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';

export async function GET(req: Request) {
  const user = await getAuthedUser(req);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const presets = await prisma.drillPreset.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json({
    presets: presets.map((p) => ({
      id: p.id,
      name: p.name,
      filters: JSON.parse(p.filtersJson),
      position: p.position,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getAuthedUser(req);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const name = body?.name ? String(body.name).trim() : '';
  const filters = body?.filters || {};

  if (!name) {
    return NextResponse.json({ error: 'name_required' }, { status: 400 });
  }

  // Check if name already exists for this user
  const existing = await prisma.drillPreset.findUnique({
    where: { userId_name: { userId: user.id, name } },
  });

  if (existing) {
    return NextResponse.json({ error: 'name_already_exists' }, { status: 400 });
  }

  // Get current count
  const count = await prisma.drillPreset.count({
    where: { userId: user.id },
  });

  // If at limit (5), delete the oldest
  if (count >= 5) {
    const oldest = await prisma.drillPreset.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    });

    if (oldest) {
      await prisma.drillPreset.delete({ where: { id: oldest.id } });
    }
  }

  const preset = await prisma.drillPreset.create({
    data: {
      userId: user.id,
      name,
      filtersJson: JSON.stringify(filters),
      position: count < 5 ? count : 4,
    },
  });

  return NextResponse.json({
    ok: true,
    preset: {
      id: preset.id,
      name: preset.name,
      filters: JSON.parse(preset.filtersJson),
      position: preset.position,
      createdAt: preset.createdAt,
      updatedAt: preset.updatedAt,
    },
  });
}
