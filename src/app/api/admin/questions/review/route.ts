import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { ensureAdminByUserId } from '@/lib/rbac';

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({error:'unauthorized'},{status:401});
  await ensureAdminByUserId(u.id);
  const b = await req.json().catch(()=> ({}));
  const id = String(b?.id || '');
  const action = String(b?.action || '');
  const dupId = b?.duplicateOfId ? String(b.duplicateOfId) : null;

  if (!id || !['approve','reject','duplicate'].includes(action)) {
    return NextResponse.json({ error:'bad_request' }, { status:400 });
  }

  if (action === 'approve') {
    await prisma.question.update({ where:{ id }, data:{ status:'approved' } });
  } else if (action === 'reject') {
    await prisma.question.update({ where:{ id }, data:{ status:'rejected' } });
  } else {
    if (!dupId) return NextResponse.json({ error:'need_duplicateOfId' }, { status:400 });
    await prisma.question.update({ where:{ id }, data:{ status:'duplicate', duplicateOfId: dupId } });
  }
  return NextResponse.json({ ok:true });
}
