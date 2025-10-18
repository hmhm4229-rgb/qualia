import { prisma } from '@/lib/prisma';

/**
 * WARNING: This authentication method relies on client-provided headers.
 * For production use, consider implementing proper server-side session validation
 * using NextAuth sessions or JWT verification instead of trusting arbitrary headers.
 */
export async function getAuthedUser(req: Request) {
  // Client session is localStorage-based; we inject an email header in the browser.
  // SECURITY NOTE: Headers can be spoofed. This should be replaced with proper session validation.
  let email = req.headers.get('x-user-email')?.toLowerCase() || '';

  // Only allow demo fallback in non-production environments
  if (!email && process.env.NODE_ENV !== 'production') {
    email = 'demo@example.com';
  }

  if (!email) return null;

  const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email } });
  return user;
}
