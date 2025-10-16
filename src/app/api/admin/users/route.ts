import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthedUser } from '@/lib/authn';
import { ensureAdminByUserId } from '@/lib/rbac';
import { logEvent } from '@/lib/audit';

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({error:'unauthorized'},{status:401});
  await ensureAdminByUserId(u.id);
  const items = await prisma.user.findMany({
    select: { id:true, email:true, name:true, role:true, createdAt:true },
    orderBy:{ createdAt:'desc' },
    take:200
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const u = await getAuthedUser(req).catch(()=>null);
  if (!u) return NextResponse.json({error:'unauthorized'},{status:401});
  await ensureAdminByUserId(u.id);
  const b = await req.json().catch(()=> ({}));
  const id = String(b?.id||'');
  const role = String(b?.role||'');
  if (!id || !['user','admin'].includes(role)) return NextResponse.json({error:'bad_request'},{status:400});
  if (id === u.id && role !== 'admin') {
    // 自分を user に落とすと閉め出されるため警告
    return NextResponse.json({error:'cannot_downgrade_self'},{status:400});
  }
  await prisma.user.update({ where:{ id }, data:{ role: role as 'user'|'admin' } });
  await logEvent(u.id, 'admin:role_changed', { targetUserId: id, role });
  return NextResponse.json({ ok:true });
}
