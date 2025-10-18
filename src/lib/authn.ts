import { prisma } from '@/lib/prisma';

export async function getAuthedUser(req: Request) {
  // Client session is localStorage-based; we inject an email header in the browser.
  let email = req.headers.get('x-user-email')?.toLowerCase() || '';

  // Only allow demo fallback in non-production environments
  if (!email && process.env.NODE_ENV !== 'production') {
    email = 'demo@example.com';
  }

  if (!email) return null;

  const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email } });
  return user;
}
