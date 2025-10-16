import { prisma } from '@/lib/prisma';
import { logEvent } from './audit';

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map(s => s.trim().toLowerCase())
  .filter(Boolean);

// dev では demo@example.com を強制admin（既存E2Eの互換）
function isDevAutoAdmin(email?: string | null) {
  return process.env.NODE_ENV !== 'production' && (email || '').toLowerCase() === 'demo@example.com';
}

export async function isAdminByUserId(userId: string) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, role: true } });
  const email = (u?.email || '').toLowerCase();
  return u?.role === 'admin' || ADMIN_EMAILS.includes(email) || isDevAutoAdmin(email);
}

export async function ensureAdminByUserId(userId: string) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, role: true } });
  const email = (u?.email || '').toLowerCase();
  const ok =
    u?.role === 'admin' ||
    ADMIN_EMAILS.includes(email) ||
    isDevAutoAdmin(email);
  if (!ok) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const err: any = new Error('forbidden');
    err.status = 403;
    throw err;
  }
  await logEvent(userId, 'admin:access', {});
}

export function isEmailAdmin(email?: string | null, role?: string | null) {
  const e = (email || '').toLowerCase();
  return role === 'admin' || ADMIN_EMAILS.includes(e) || isDevAutoAdmin(e);
}
