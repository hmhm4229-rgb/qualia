import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { ensureAdminByUserId } from '@/lib/rbac';
import { jaccard } from '@/lib/similar';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({error:'unauthorized'},{status:401});
  await ensureAdminByUserId(u.id);
  const url = new URL(req.url);
  const limit = Math.min(100, Number(url.searchParams.get('limit')||30));

  const pendings = await prisma.question.findMany({
    where: { status: 'pending' },
    orderBy: { updatedAt: 'asc' },
    take: limit,
    include: { choices: true }
  });

  const pool = await prisma.question.findMany({
    where: { status: 'approved' },
    orderBy: { updatedAt: 'desc' },
    take: 1000,
    select: { id:true, stem:true }
  });

  const items = pendings.map(p => {
    const sims = pool
      .map(x => ({ id: x.id, score: jaccard(p.stem, x.stem) }))
      .filter(r => r.score >= 0.65)
      .sort((a,b)=> b.score - a.score)
      .slice(0, 3);
    return { ...p, similar: sims };
  });

  return NextResponse.json({ items });
}
